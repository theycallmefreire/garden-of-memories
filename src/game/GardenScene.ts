import Phaser from 'phaser';
import dogsData from '../content/dogs.json';
import garden from '../content/garden.json';
import { KeyboardControls } from './controls';
import { Dog, type DogConfig } from './dog';
import { ProvisionalDog } from './dogVisual';
import { moveVisitor } from './movement';
import { createWalkable, distanceToOutline, insideOutline, smoothOutline } from './terrain';
import { TouchControls } from './touch';
import { viewZoom } from './view';
import { ProvisionalVisitor } from './visitor';

const outline = smoothOutline(garden.island.outline);
const trunks = garden.trees.map((tree) => ({ x: tree.x, y: tree.y, radius: tree.trunkRadius }));
const walkable = createWalkable(outline, garden.island.edgeMargin, garden.visitor.footRadius, trunks);
const dogs: DogConfig[] = dogsData;

/** Cena do jardim. Toda a arte daqui é PROVISÓRIA e será trocada pelos desenhos do projeto. */
export class GardenScene extends Phaser.Scene {
  private visitor!: ProvisionalVisitor;
  private keyboard!: KeyboardControls;
  private touch!: TouchControls;
  private host!: HTMLElement;
  private dogs: { dog: Dog; visual: ProvisionalDog }[] = [];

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
      const visual = new ProvisionalDog(this, dog.position);
      visual.update({ x: 0, y: 0 });
      return { dog, visual };
    });

    const camera = this.cameras.main;
    camera.setBounds(0, 0, garden.world.width, garden.world.height);
    camera.startFollow(this.visitor.root, true, garden.camera.follow, garden.camera.follow);
    this.applyZoom();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.applyZoom, this);

    this.keyboard = new KeyboardControls(host);
    this.touch = new TouchControls(host);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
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

    for (const { dog, visual } of this.dogs) {
      const was = { ...dog.position };
      dog.update(Math.min(delta, 50), next);
      visual.root.setPosition(dog.position.x, dog.position.y);
      visual.update({ x: dog.position.x - was.x, y: dog.position.y - was.y });
    }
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
