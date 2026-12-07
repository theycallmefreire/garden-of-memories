import Phaser from 'phaser';
import type { DogState } from './dog';
import type { Point } from './movement';

/**
 * Aparência PROVISÓRIA de cada cachorro, até os desenhos do primo do autor chegarem.
 * Serve para reconhecer quem é quem: porte, cores, marcas e o jeito de descansar.
 */
export interface DogAppearance {
  /** `basic`: silhueta simples; `poodle`: pelo cacheado e fofo; `hound`: grandão de orelha caída. */
  style: 'basic' | 'poodle' | 'hound' | string;
  /** Porte: 1 é o tamanho médio; 0.8 é pequeno; 1.5 é grande. */
  size: number;
  coat: string;
  ears: string;
  muzzle: string;
  /** Cor das manchas no corpo, se tiver. */
  patches?: string;
  /** Marca especial; `fingerprint` é a mancha em forma de digital no meio da testa (Sadan). */
  mark?: 'fingerprint' | string;
  /** Pose ao descansar: `pawInMouth` (Bibi, deitada com a patinha na boca) ou `sleep` (deitado dormindo). */
  restPose?: 'pawInMouth' | 'sleep' | string;
}

/** O que o cachorro está fazendo além do estado, para escolher a pose. */
export interface DogActivity {
  /** Ação da mania em andamento: `eat`, `rub` (se esfregar), `sit` (sentar). */
  action?: string;
  /** Rolando no chão de barriga pra cima. */
  rolling?: boolean;
}

type Pose = 'stand' | 'lying' | 'bellyUp' | 'sit';

const color = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
const lighter = (hex: string, amount: number) => Phaser.Display.Color.HexStringToColor(hex).lighten(amount).color;
const darker = (hex: string, amount: number) => Phaser.Display.Color.HexStringToColor(hex).darken(amount).color;

/** Altura do assento da cadeira (desenhada em `GardenScene.drawChair`), em unidades do mundo. */
export const CHAIR_SEAT = 21;

/**
 * Cachorro PROVISÓRIO desenhado com formas simples, em silhueta de lado. Será trocado pelos
 * desenhos do projeto; só a aparência muda — posição (pés), profundidade e direção continuam valendo.
 */
export class ProvisionalDog {
  readonly root: Phaser.GameObjects.Container;
  private body: Phaser.GameObjects.Graphics;
  private halo: Phaser.GameObjects.Graphics;
  private alert: Phaser.GameObjects.Text;
  private look: DogAppearance;
  private pose: Pose | null = null;
  private facingLeft = false;
  private walked = 0;
  private wiggle = 0;

  constructor(scene: Phaser.Scene, at: Point, look: DogAppearance, calm = false) {
    this.look = look;
    const s = look.size;
    // Brilho de "dá para interagir": um halo claro em volta, que pulsa devagar (parado se o
    // sistema pede menos movimento). Um aviso em texto acompanha, então não depende só da cor.
    this.halo = scene.add.graphics();
    this.halo.fillStyle(0xfff1a8, 0.45);
    this.halo.fillEllipse(4 * s, -12 * s, 72 * s, 50 * s);
    this.halo.lineStyle(3, 0xffe27a, 0.95);
    this.halo.strokeEllipse(4 * s, -12 * s, 72 * s, 50 * s);
    this.halo.setVisible(false);
    if (!calm) scene.tweens.add({ targets: this.halo, alpha: 0.55, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const shadow = scene.add.graphics();
    shadow.fillStyle(0x364b36, 0.22);
    shadow.fillEllipse(0, 0, 38 * s, 11 * s);
    this.body = scene.add.graphics();
    // "!" de quando sai correndo atrás de uma mania (a melancia da Bibi).
    this.alert = scene.add
      .text(4 * s, -52 * s, '!', { fontFamily: 'Georgia, serif', fontSize: '22px', fontStyle: 'bold', color: '#c0392b', stroke: '#fff8e6', strokeThickness: 4 })
      .setOrigin(0.5, 1)
      .setVisible(false);
    this.root = scene.add.container(at.x, at.y, [this.halo, shadow, this.body, this.alert]);
    this.setPose('stand');
  }

  /** Liga/desliga o brilho de quando o visitante está perto o bastante para interagir. */
  setHighlighted(on: boolean): void {
    this.halo.setVisible(on);
  }

  /** `step` é quanto andou neste quadro; `state` e `activity` decidem a pose. */
  update(step: Point, state: DogState = 'wandering', activity: DogActivity = {}): void {
    const moving = step.x !== 0 || step.y !== 0;
    const atTreat = state === 'eating';
    if (atTreat) this.facingLeft = false; // o objeto da mania fica à direita / embaixo
    else if (step.x < -0.01) this.facingLeft = true;
    else if (step.x > 0.01) this.facingLeft = false;

    let pose: Pose = 'stand';
    if (activity.rolling && this.supports('bellyUp')) pose = 'bellyUp';
    else if (state === 'resting' && !moving && this.look.restPose && this.supports('lying')) pose = 'lying';
    else if (atTreat && activity.action === 'sit' && this.supports('sit')) pose = 'sit';
    this.setPose(pose);

    const s = this.look.size;
    this.body.setScale(this.facingLeft ? -s : s, s);
    this.walked = moving ? this.walked + Math.hypot(step.x, step.y) : 0;
    this.wiggle += 1;
    const hop = state === 'running' ? 4 : 2.4;
    this.body.y = moving ? -Math.abs(Math.sin(this.walked / 7)) * hop * s : pose === 'sit' && atTreat ? -CHAIR_SEAT : 0;
    // Se esfregando: embaixo da rede (vai e volta) ou no chão de barriga pra cima (balança).
    const rubbing = atTreat && activity.action === 'rub';
    this.body.x = rubbing ? Math.sin(this.wiggle / 3) * 3 * s : 0;
    this.body.rotation = pose === 'bellyUp' ? Math.sin(this.wiggle / 4) * 0.12 : 0;
    this.alert.setVisible(state === 'running');
    this.root.setDepth(this.root.y);
  }

  private supports(pose: Pose): boolean {
    if (pose === 'stand') return true;
    if (this.look.style === 'hound') return true;
    if (this.look.style === 'poodle') return pose === 'lying' && this.look.restPose === 'pawInMouth';
    return false;
  }

  private setPose(pose: Pose): void {
    if (pose === this.pose) return;
    this.pose = pose;
    const g = this.body;
    g.clear();
    if (this.look.style === 'hound') {
      if (pose === 'lying') this.drawHoundSleeping(g);
      else if (pose === 'bellyUp') this.drawHoundBellyUp(g);
      else if (pose === 'sit') this.drawHoundSitting(g);
      else this.drawHound(g);
    } else if (this.look.style === 'poodle') {
      if (pose === 'lying') this.drawPoodleLyingPawInMouth(g);
      else this.drawPoodle(g);
    } else {
      this.drawBasic(g);
    }
  }

  private drawBasic(g: Phaser.GameObjects.Graphics): void {
    const { coat, ears, muzzle } = this.look;
    g.fillStyle(darker(coat, 25));
    g.fillRoundedRect(-15, -6, 5, 11, 2);
    g.fillRoundedRect(7, -6, 5, 11, 2);
    g.fillStyle(color(coat));
    g.fillEllipse(0, -12, 34, 17);
    g.lineStyle(4, color(coat));
    g.lineBetween(-16, -16, -25, -25);
    g.fillCircle(15, -18, 10);
    g.fillStyle(color(ears));
    g.fillEllipse(17, -26, 7, 11);
    g.fillStyle(color(muzzle));
    g.fillEllipse(22, -16, 8, 6);
    g.fillStyle(0x4d463d);
    g.fillCircle(25, -16, 1.3);
  }

  /** Poodle em pé: corpo de cachos (vários círculos), topete, orelha caída escura e pompom no rabo. */
  private drawPoodle(g: Phaser.GameObjects.Graphics): void {
    const { coat, ears, muzzle } = this.look;
    const base = color(coat);
    const light = lighter(coat, 8);
    const shade = darker(coat, 12);
    g.fillStyle(shade);
    for (const x of [-13, -6, 6, 12]) {
      g.fillRoundedRect(x - 2.5, -10, 5, 12, 2);
      g.fillCircle(x, 1, 3.6);
    }
    g.fillStyle(base);
    for (const [x, y, r] of [[-11, -16, 8], [-3, -19, 9], [6, -18, 8.5], [-6, -12, 8], [4, -12, 8]]) g.fillCircle(x, y, r);
    g.fillCircle(-18, -24, 5);
    g.fillStyle(light);
    for (const [x, y, r] of [[-8, -21, 3], [1, -23, 3.2], [8, -21, 2.6], [-14, -15, 2.4], [-19, -26, 2]]) g.fillCircle(x, y, r);
    g.fillStyle(base);
    g.fillCircle(14, -26, 8);
    g.fillStyle(light);
    g.fillCircle(13, -33, 6);
    g.fillCircle(10, -31, 3.5);
    g.fillStyle(color(ears));
    g.fillEllipse(10, -21, 7, 14);
    g.fillStyle(color(muzzle));
    g.fillEllipse(21, -24, 8, 6);
    g.fillStyle(0x2f2c2c);
    g.fillCircle(25, -24.5, 1.8);
    g.fillCircle(16.5, -27.5, 1.1);
  }

  /** Poodle deitada de lado, olhos fechados, com a patinha da frente encostada na boca. */
  private drawPoodleLyingPawInMouth(g: Phaser.GameObjects.Graphics): void {
    const { coat, ears, muzzle } = this.look;
    const base = color(coat);
    const light = lighter(coat, 8);
    const shade = darker(coat, 12);
    g.fillStyle(shade);
    g.fillCircle(-16, -3, 5);
    g.fillCircle(-9, -1.5, 4);
    g.fillStyle(base);
    for (const [x, y, r] of [[-13, -8, 7.5], [-4, -9, 8.5], [5, -8, 7.5]]) g.fillCircle(x, y, r);
    g.fillCircle(-21, -10, 4.5);
    g.fillStyle(light);
    for (const [x, y, r] of [[-9, -13, 2.6], [0, -14, 2.8], [-16, -11, 2.2]]) g.fillCircle(x, y, r);
    g.fillStyle(base);
    g.fillCircle(15, -9, 7.5);
    g.fillStyle(light);
    g.fillCircle(13, -15.5, 5);
    g.fillStyle(color(ears));
    g.fillEllipse(10.5, -5.5, 6, 12);
    g.fillStyle(color(muzzle));
    g.fillEllipse(21, -7, 8, 5.5);
    g.fillStyle(0x2f2c2c);
    g.fillCircle(24.8, -7.6, 1.6);
    g.lineStyle(1.2, 0x2f2c2c, 1);
    g.lineBetween(15.5, -10.5, 18.5, -10.5);
    // A patinha: sai de baixo do peito e encosta na boca.
    g.fillStyle(shade);
    g.fillRoundedRect(8, -4.5, 12, 4.5, 2.2);
    g.fillStyle(light);
    g.fillCircle(20.5, -3.6, 3.2);
  }

  /** Marca na testa (a "digital" do Sadan): anéis pequenos, como uma impressão digital. */
  private drawMark(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
    if (this.look.mark !== 'fingerprint') return;
    const ink = darker(this.look.patches ?? this.look.ears, 10);
    g.fillStyle(lighter(this.look.patches ?? this.look.ears, 6), 0.9);
    g.fillEllipse(x, y, 7, 5.5);
    g.lineStyle(0.9, ink, 0.95);
    g.strokeEllipse(x, y, 6, 4.6);
    g.strokeEllipse(x, y, 3.6, 2.6);
    g.fillStyle(ink, 0.95);
    g.fillCircle(x, y, 0.8);
  }

  private drawPatches(g: Phaser.GameObjects.Graphics, spots: readonly (readonly number[])[]): void {
    if (!this.look.patches) return;
    g.fillStyle(color(this.look.patches));
    for (const [x, y, w, h] of spots) g.fillEllipse(x, y, w, h);
  }

  /** Grandão em pé: corpo comprido, manchas, orelha caída, focinho escuro e a digital na testa. */
  private drawHound(g: Phaser.GameObjects.Graphics): void {
    const { coat, ears, muzzle } = this.look;
    const shade = darker(coat, 8);
    g.fillStyle(shade);
    for (const x of [-15, -8, 9, 15]) g.fillRoundedRect(x - 2.6, -13, 5.2, 14, 2.4);
    g.lineStyle(3.6, color(coat));
    g.lineBetween(-18, -19, -26, -26);
    g.fillStyle(color(coat));
    g.fillEllipse(0, -17, 40, 19);
    this.drawPatches(g, [[-7, -21, 16, 8], [-15, -15, 8, 6], [7, -14, 9, 6]]);
    g.fillStyle(color(coat));
    g.fillEllipse(14, -22, 12, 14);
    g.fillCircle(19, -27, 9.5);
    g.fillEllipse(27, -24, 13, 9);
    g.fillStyle(color(muzzle));
    g.fillEllipse(30, -22.5, 8, 6.5);
    g.fillStyle(0x221f1d);
    g.fillCircle(33, -24, 2.3);
    g.fillCircle(22, -29, 1.3);
    g.fillStyle(color(ears));
    g.fillEllipse(15.5, -22, 8.5, 15);
    this.drawMark(g, 20, -33);
  }

  /** Grandão deitado dormindo: corpo esticado no chão, cabeça nas patas, olho fechado. */
  private drawHoundSleeping(g: Phaser.GameObjects.Graphics): void {
    const { coat, ears, muzzle } = this.look;
    const shade = darker(coat, 8);
    g.lineStyle(3.4, color(coat));
    g.lineBetween(-21, -5, -28, -1);
    g.fillStyle(shade);
    g.fillEllipse(-15, -4, 13, 8);
    g.fillStyle(color(coat));
    g.fillEllipse(-1, -8.5, 42, 15);
    this.drawPatches(g, [[-8, -12, 16, 6], [-17, -8, 7, 5], [6, -7, 8, 5]]);
    g.fillStyle(shade);
    g.fillRoundedRect(12, -4.5, 18, 5, 2.5);
    g.fillStyle(color(coat));
    g.fillCircle(21, -10.5, 8.5);
    g.fillEllipse(29, -8.5, 13, 8);
    g.fillStyle(color(muzzle));
    g.fillEllipse(32, -7.5, 8, 6);
    g.fillStyle(0x221f1d);
    g.fillCircle(35, -8.5, 2.1);
    g.lineStyle(1.3, 0x221f1d, 1);
    g.lineBetween(22, -12.5, 26, -12.5);
    g.fillStyle(color(ears));
    g.fillEllipse(17.5, -6, 8, 13);
    this.drawMark(g, 22, -16);
  }

  /** Grandão de barriga pra cima, patas pro alto, se coçando no chão. */
  private drawHoundBellyUp(g: Phaser.GameObjects.Graphics): void {
    const { coat, ears, muzzle } = this.look;
    const shade = darker(coat, 8);
    g.fillStyle(shade);
    for (const [x, tilt] of [[-14, -3], [-7, 2], [8, -2], [14, 3]]) {
      g.fillRoundedRect(x - 2.6, -27, 5.2, 13, 2.4);
      g.fillCircle(x + tilt * 0.4, -27, 3.4);
    }
    g.fillStyle(color(coat));
    g.fillEllipse(0, -10, 40, 17);
    g.fillStyle(lighter(coat, 3));
    g.fillEllipse(1, -14, 26, 7);
    this.drawPatches(g, [[-12, -6, 12, 5], [9, -6, 8, 4]]);
    g.fillStyle(color(ears));
    g.fillEllipse(17, -1, 13, 5);
    g.fillEllipse(27, -1, 9, 5);
    g.fillStyle(color(coat));
    g.fillCircle(22, -8, 8.5);
    g.fillEllipse(29, -12, 11, 9);
    g.fillStyle(color(muzzle));
    g.fillEllipse(31, -14, 8, 6);
    g.fillStyle(0x221f1d);
    g.fillCircle(33, -16, 2.1);
    g.fillCircle(20, -5, 1.3);
    g.fillCircle(25, -4, 1.3);
    g.fillStyle(0xffffff);
    g.fillRect(28.5, -10.5, 4, 1.5);
    this.drawMark(g, 19, -2.5);
  }

  /** Grandão sentado (na cadeira), de lado, olhando pra frente. */
  private drawHoundSitting(g: Phaser.GameObjects.Graphics): void {
    const { coat, ears, muzzle } = this.look;
    const shade = darker(coat, 8);
    g.lineStyle(3.4, color(coat));
    g.lineBetween(-12, -3, -24, -1);
    g.fillStyle(color(coat));
    g.fillCircle(-5, -10, 11);
    g.fillEllipse(3, -22, 18, 28);
    this.drawPatches(g, [[-7, -14, 10, 9], [-1, -26, 8, 10]]);
    g.fillStyle(shade);
    g.fillRoundedRect(6, -22, 5, 22, 2.4);
    g.fillRoundedRect(11, -22, 5, 22, 2.4);
    g.fillStyle(color(coat));
    g.fillCircle(9, -38, 9.5);
    g.fillEllipse(17, -35, 13, 9);
    g.fillStyle(color(muzzle));
    g.fillEllipse(20, -33.5, 8, 6.5);
    g.fillStyle(0x221f1d);
    g.fillCircle(23, -35, 2.3);
    g.fillCircle(12, -40, 1.3);
    g.fillStyle(color(ears));
    g.fillEllipse(5.5, -33, 8.5, 15);
    this.drawMark(g, 10, -44);
  }
}
