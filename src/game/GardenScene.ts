import Phaser from 'phaser';
import dogsData from '../content/dogs.json';
import garden from '../content/garden.json';
import memoriesData from '../content/memories.json';
import { MemoryPanel } from '../ui/memoryPanel';
import { KeyboardControls } from './controls';
import { Dog, type DogConfig, type DogTreat } from './dog';
import { CHAIR_SEAT, ProvisionalDog, type DogAppearance } from './dogVisual';
import { hitTest, nearestWithin } from './interaction';
import { browserStore, MemoryHistory, type Memory } from './memories';
import { moveVisitor } from './movement';
import { createWalkable, distanceToOutline, insideOutline, smoothOutline } from './terrain';
import { TouchControls } from './touch';
import { viewZoom } from './view';
import { ProvisionalVisitor } from './visitor';

const outline = smoothOutline(garden.island.outline);
const trunks = garden.trees.map((tree) => ({ x: tree.x, y: tree.y, radius: tree.trunkRadius }));
const walkable = createWalkable(outline, garden.island.edgeMargin, garden.visitor.footRadius, trunks);
const dogs: (DogConfig & { name: string; pronoun?: string; appearance: DogAppearance })[] = dogsData;
const memories: Memory[] = memoriesData;
/** Teclas para interagir com o cachorro mais próximo. */
const INTERACT_KEYS = new Set(['KeyE', 'Space']);

interface DogEntry {
  id: string;
  name: string;
  dog: Dog;
  visual: ProvisionalDog;
  /** "ele" ou "ela", para o aviso ("clique nele/nela"). */
  pronoun: string;
  /** Porte do desenho, para a área de clique. */
  size: number;
  /** Objetos das manias: os `always` ficam no jardim; os `during` aparecem só na hora. */
  treats: { treat: DogTreat; graphic: Phaser.GameObjects.Graphics }[];
  /** Mesma referência da posição do Dog: é o que `nearestWithin`/`hitTest` leem. */
  position: { x: number; y: number };
}

/** Cena do jardim. Toda a arte daqui é PROVISÓRIA e será trocada pelos desenhos do projeto. */
export class GardenScene extends Phaser.Scene {
  private visitor!: ProvisionalVisitor;
  private keyboard!: KeyboardControls;
  private touch!: TouchControls;
  private host!: HTMLElement;
  private dogs: DogEntry[] = [];
  private nearest: DogEntry | null = null;
  private panel!: MemoryPanel;
  private nearby!: { box: HTMLElement; keyboard: HTMLElement; touch: HTMLElement };
  private listeners = new AbortController();
  private history = new MemoryHistory(browserStore());

  constructor() {
    super('garden');
  }

  create(): void {
    const host = document.getElementById('garden');
    if (!host) throw new Error('Área do jardim não encontrada.');
    this.host = host;
    const random = new Phaser.Math.RandomDataGenerator([garden.decoration.seed]);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.drawClouds(random, calm);
    this.drawIsland(random);
    this.drawTrees();

    this.visitor = new ProvisionalVisitor(this, garden.visitor.spawn);
    this.visitor.update({ x: 0, y: 0 });

    // Cada cachorro nasce sempre no mesmo lugar (D07). O sorteio de passeio é semeado pelo id,
    // então o mesmo cachorro tende a repetir o jeito de passear — útil para testar.
    this.dogs = dogs.map((config) => {
      const rng = new Phaser.Math.RandomDataGenerator([garden.decoration.seed, config.id]);
      const dogWalkable = createWalkable(outline, garden.island.edgeMargin, config.behavior.footRadius, trunks);
      const dog = new Dog(config, dogWalkable, () => rng.frac());
      const visual = new ProvisionalDog(this, dog.position, config.appearance, calm);
      visual.update({ x: 0, y: 0 }, dog.state);
      const treats = (config.behavior.treats ?? []).map((treat) => ({ treat, graphic: this.drawTreat(treat) }));
      return {
        id: config.id,
        name: config.name,
        pronoun: config.pronoun ?? 'ele',
        size: config.appearance.size,
        dog,
        visual,
        treats,
        position: dog.position,
      };
    });

    const camera = this.cameras.main;
    camera.setBounds(0, 0, garden.world.width, garden.world.height);
    camera.startFollow(this.visitor.root, true, garden.camera.follow, garden.camera.follow);
    this.applyZoom();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.applyZoom, this);

    const dialog = document.getElementById('memory');
    const box = document.getElementById('nearby');
    if (!(dialog instanceof HTMLDialogElement) || !box) throw new Error('Painel de lembrança não encontrado.');
    this.panel = new MemoryPanel(dialog, () => this.closedMemory());
    this.nearby = {
      box,
      keyboard: box.querySelector<HTMLElement>('.for-keyboard') ?? box,
      touch: box.querySelector<HTMLElement>('.for-touch') ?? box,
    };

    // Registrado ANTES dos controles: se o toque/clique for num cachorro ao alcance, abre a
    // lembrança e impede que o mesmo toque vire o manche de andar.
    const options = { signal: this.listeners.signal };
    host.addEventListener('focus', () => host.classList.add('started'), options);
    host.addEventListener('pointerdown', (event) => {
      const hit = hitTest(this.dogs, this.toWorld(event), this.visitor.root, garden.interaction);
      if (!hit) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      this.openMemory(hit);
    }, options);
    host.addEventListener('keydown', (event) => {
      if (!INTERACT_KEYS.has(event.code) || event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
      event.preventDefault();
      if (this.nearest) this.openMemory(this.nearest);
    }, options);

    this.keyboard = new KeyboardControls(host);
    this.touch = new TouchControls(host);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.listeners.abort();
      this.panel.destroy();
      this.keyboard.destroy();
      this.touch.destroy();
      this.scale.off(Phaser.Scale.Events.RESIZE, this.applyZoom, this);
    });
  }

  update(_time: number, delta: number): void {
    const root = this.visitor.root;
    const before = { x: root.x, y: root.y };
    const keyboard = this.keyboard.direction();
    const touch = this.touch.direction();
    // Somados: stepFor trava a intensidade em 1, então usar os dois ao mesmo tempo não acelera.
    const direction = { x: keyboard.x + touch.x, y: keyboard.y + touch.y };
    // Limita saltos após travamentos longos; em 30/60 FPS usa o tempo real do quadro.
    const next = moveVisitor(before, direction, garden.visitor.speed, Math.min(delta, 50), walkable.canStand, walkable.pushOut);
    root.setPosition(next.x, next.y);
    const step = { x: next.x - before.x, y: next.y - before.y };
    this.visitor.update(step);
    if (step.x !== 0 || step.y !== 0) this.host.classList.add('walked');

    for (const entry of this.dogs) {
      const { dog, visual } = entry;
      const was = { ...dog.position };
      dog.update(Math.min(delta, 50), next);
      entry.position = dog.position;
      visual.root.setPosition(dog.position.x, dog.position.y);
      const active = dog.activeTreat;
      visual.update({ x: dog.position.x - was.x, y: dog.position.y - was.y }, dog.state, { action: active?.action, rolling: dog.rolling });
      for (const { treat, graphic } of entry.treats) graphic.setVisible(treat.show === 'always' || treat === active);
    }
    this.setNearest(nearestWithin(this.dogs, next, garden.interaction.radius));
  }

  /** Muda o cachorro destacado (brilho + aviso em texto) só quando ele muda, não a cada quadro. */
  private setNearest(entry: DogEntry | null): void {
    if (entry === this.nearest) return;
    this.nearest?.visual.setHighlighted(false);
    this.nearest = entry;
    entry?.visual.setHighlighted(true);
    this.nearby.box.classList.toggle('visible', entry !== null);
    const it = entry?.pronoun === 'ela' ? 'nela' : 'nele';
    this.nearby.keyboard.textContent = entry ? `${entry.name} está aqui. Aperte E ou clique ${it}.` : '';
    this.nearby.touch.textContent = entry ? `${entry.name} está aqui. Toque ${it}.` : '';
  }

  /** Abre a lembrança do cachorro e pausa o jardim (cachorros, nuvens e visitante) até fechar. */
  private openMemory(entry: DogEntry): void {
    if (this.panel.isOpen) return;
    this.keyboard.reset();
    this.touch.reset();
    this.scene.pause();
    this.panel.open({ dogName: entry.name, memory: this.history.choose(memories, entry.id) });
  }

  private closedMemory(): void {
    this.keyboard.reset();
    this.touch.reset();
    this.scene.resume();
    this.host.focus({ preventScroll: true });
  }

  /**
   * Objetos provisórios das manias. O cachorro para no ponto da mania virado para a direita:
   * a melancia fica na frente do focinho; a rede, por cima de quem se esfrega embaixo; a
   * cadeira, embaixo de quem senta. Nome desconhecido vira um petisco genérico.
   */
  private drawTreat(treat: DogTreat): Phaser.GameObjects.Graphics {
    const always = treat.show === 'always';
    if (treat.name === 'rede') return this.drawHammock(treat).setVisible(always);
    if (treat.name === 'cadeira') return this.drawChair(treat).setVisible(always);
    const g = this.add.graphics({ x: treat.x + 30, y: treat.y + 2 }).setDepth(treat.y - 1).setVisible(always);
    g.fillStyle(0x364b36, 0.2);
    g.fillEllipse(0, 2, 40, 10);
    if (treat.name === 'melancia') {
      // Fatia de melancia em pé: casca verde, faixa clara, polpa vermelha e sementes.
      g.fillStyle(0x3f7d3a);
      g.slice(0, 0, 20, Math.PI, 0, false);
      g.fillPath();
      g.fillStyle(0xe8f0c8);
      g.slice(0, 0, 17, Math.PI, 0, false);
      g.fillPath();
      g.fillStyle(0xe5484d);
      g.slice(0, 0, 15, Math.PI, 0, false);
      g.fillPath();
      g.fillStyle(0x2b2522);
      for (const [x, y] of [[-8, -5], [-2, -9], [5, -6], [9, -3], [0, -3]]) g.fillEllipse(x, y, 2.2, 3.2);
    } else {
      g.fillStyle(0xd9a05b);
      g.fillCircle(0, -6, 8);
    }
    return g;
  }

  /** Rede listrada atada entre dois esteios; fica na frente de quem está embaixo dela. */
  private drawHammock(treat: DogTreat): Phaser.GameObjects.Graphics {
    const g = this.add.graphics({ x: treat.x, y: treat.y }).setDepth(treat.y + 2);
    g.fillStyle(0x364b36, 0.18);
    g.fillEllipse(0, 4, 150, 22);
    g.fillStyle(0x7a5a43);
    g.fillRoundedRect(-78, -70, 8, 72, 3);
    g.fillRoundedRect(70, -70, 8, 72, 3);
    // Corpo da rede: uma faixa curva (caída no meio), em listras rosa e azul.
    const sag = (t: number) => -62 + Math.sin(t * Math.PI) * 30;
    const stripes = [0xd8679a, 0x5b7fd1, 0xf2e6ef, 0xd8679a, 0x5b7fd1];
    const band = 3.2;
    stripes.forEach((stripe, i) => {
      const points: Phaser.Math.Vector2[] = [];
      for (let k = 0; k <= 20; k++) {
        const t = k / 20;
        points.push(new Phaser.Math.Vector2(-70 + 140 * t, sag(t) + i * band * Math.sin(t * Math.PI)));
      }
      for (let k = 20; k >= 0; k--) {
        const t = k / 20;
        points.push(new Phaser.Math.Vector2(-70 + 140 * t, sag(t) + (i + 1) * band * Math.sin(t * Math.PI) + 0.6));
      }
      g.fillStyle(stripe);
      g.fillPoints(points, true);
    });
    g.lineStyle(1.5, 0xe8dcc2);
    g.lineBetween(-74, -64, -64, -62);
    g.lineBetween(74, -64, 64, -62);
    return g;
  }

  /**
   * Cadeira de fio azul, de lado, com o encosto à esquerda (o cachorro senta olhando pra direita).
   * Desenhada em escala para caber um cachorro grande; o assento fica na altura `CHAIR_SEAT`.
   */
  private drawChair(treat: DogTreat): Phaser.GameObjects.Graphics {
    const g = this.add.graphics({ x: treat.x, y: treat.y }).setDepth(treat.y - 1).setScale(CHAIR_SEAT / 14);
    g.fillStyle(0x364b36, 0.18);
    g.fillEllipse(2, 2, 52, 10);
    g.lineStyle(2.4, 0x4a4f63);
    g.lineBetween(-20, 1, -16, -13);
    g.lineBetween(22, 1, 18, -13);
    g.lineBetween(-12, 1, -14, -13);
    g.lineBetween(16, 1, 12, -13);
    g.lineStyle(3, 0x3d6fd1);
    g.strokeRoundedRect(-22, -50, 9, 38, 4);
    g.lineStyle(1, 0x7fa4f0);
    for (let y = -46; y < -14; y += 4) g.lineBetween(-21, y, -14, y);
    g.fillStyle(0x3d6fd1);
    g.fillRoundedRect(-22, -16, 46, 5, 2);
    g.lineStyle(1, 0x7fa4f0);
    for (let x = -19; x < 22; x += 4) g.lineBetween(x, -16, x, -11);
    return g;
  }

  /** Converte a posição de um clique/toque na tela para coordenadas do mundo. */
  private toWorld(event: PointerEvent): { x: number; y: number } {
    const canvas = this.game.canvas;
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) * canvas.width) / Math.max(1, rect.width);
    const y = ((event.clientY - rect.top) * canvas.height) / Math.max(1, rect.height);
    const world = this.cameras.main.getWorldPoint(x, y);
    return { x: world.x, y: world.y };
  }

  /** O jogo é desenhado em resolução própria (até 2x); o zoom compensa para manter o tamanho na tela. */
  private applyZoom(): void {
    const cssWidth = this.scale.gameSize.width * this.scale.zoom;
    const cssHeight = this.scale.gameSize.height * this.scale.zoom;
    this.cameras.main.setZoom(viewZoom(cssWidth, cssHeight, garden.camera) / this.scale.zoom);
  }

  private drawIsland(random: Phaser.Math.RandomDataGenerator): void {
    const ground = this.add.graphics().setDepth(-1000);
    const shifted = (dy: number) => outline.map((p) => new Phaser.Math.Vector2(p.x, p.y + dy));
    // Barranco por baixo da ilha: é ele que mostra que o jardim flutua.
    ground.fillStyle(0x8c7259, 1);
    ground.fillPoints(shifted(70), true);
    ground.fillStyle(0xa48a6c, 1);
    ground.fillPoints(shifted(42), true);
    ground.fillStyle(0x7f9769, 1);
    ground.fillPoints(shifted(14), true);
    ground.fillStyle(0xa9bd8e, 1);
    ground.fillPoints(shifted(0), true);

    ground.fillStyle(0xcbb397, 1);
    for (const patch of garden.dirt) ground.fillEllipse(patch.x, patch.y, patch.width, patch.height);

    ground.lineStyle(2, 0x839f6c, 0.8);
    let placed = 0;
    for (let tries = 0; placed < garden.decoration.grassTufts && tries < 5000; tries++) {
      const x = random.between(0, garden.world.width);
      const y = random.between(0, garden.world.height);
      const onDirt = garden.dirt.some((d) => ((x - d.x) / (d.width / 2)) ** 2 + ((y - d.y) / (d.height / 2)) ** 2 < 1.2);
      if (onDirt || !insideOutline({ x, y }, outline) || distanceToOutline({ x, y }, outline) < 30) continue;
      ground.lineBetween(x - 5, y, x - 9, y - 8);
      ground.lineBetween(x, y, x + 1, y - 12);
      ground.lineBetween(x + 5, y, x + 10, y - 7);
      placed++;
    }

    ground.fillStyle(0x5f7a4f, 0.25);
    for (const tree of garden.trees) ground.fillEllipse(tree.x, tree.y, tree.canopyRadius * 1.6, tree.canopyRadius * 0.45);
  }

  /** Árvores de teste: o tronco colide; a copa fica na frente do visitante quando ele passa por trás. */
  private drawTrees(): void {
    for (const tree of garden.trees) {
      const g = this.add.graphics({ x: tree.x, y: tree.y }).setDepth(tree.y);
      const trunkHeight = 52;
      g.fillStyle(0x7a5a43, 1);
      g.fillRoundedRect(-tree.trunkRadius * 0.75, -trunkHeight, tree.trunkRadius * 1.5, trunkHeight + 4, 5);
      const r = tree.canopyRadius;
      const cy = -trunkHeight - r * 0.55;
      g.fillStyle(0x6c8a57, 1);
      g.fillCircle(-r * 0.45, cy + r * 0.15, r * 0.62);
      g.fillCircle(r * 0.45, cy + r * 0.15, r * 0.62);
      g.fillCircle(0, cy - r * 0.2, r * 0.7);
      g.fillStyle(0x84a26c, 1);
      g.fillCircle(-r * 0.15, cy - r * 0.35, r * 0.32);
    }
  }

  private drawClouds(random: Phaser.Math.RandomDataGenerator, calm: boolean): void {
    let placed = 0;
    for (let tries = 0; placed < garden.decoration.clouds && tries < 5000; tries++) {
      const x = random.between(0, garden.world.width);
      const y = random.between(0, garden.world.height);
      if (insideOutline({ x, y }, outline) || distanceToOutline({ x, y }, outline) < 140) continue;
      const size = random.realInRange(0.7, 1.6);
      const cloud = this.add.graphics({ x, y }).setDepth(-2000);
      cloud.fillStyle(0xffffff, random.realInRange(0.55, 0.85));
      cloud.fillEllipse(0, 0, 170 * size, 64 * size);
      cloud.fillCircle(-30 * size, -18 * size, 38 * size);
      cloud.fillCircle(22 * size, -24 * size, 46 * size);
      if (!calm) {
        this.tweens.add({ targets: cloud, x: x + random.between(-60, 60), duration: random.between(14000, 26000), yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
      placed++;
    }
  }
}
