import Phaser from 'phaser';
import type { DogState } from './dog';
import type { Point } from './movement';

/**
 * Aparência PROVISÓRIA de cada cachorro, até os desenhos do primo do autor chegarem.
 * Serve para reconhecer quem é quem: porte, cores e o jeito de descansar.
 */
export interface DogAppearance {
  /** `basic`: silhueta simples; `poodle`: pelo cacheado e fofo. */
  style: 'basic' | 'poodle' | string;
  /** Porte: 1 é o tamanho médio; 0.8 é pequeno. */
  size: number;
  coat: string;
  ears: string;
  muzzle: string;
  /** Pose ao descansar; `pawInMouth` é deitada com a patinha na boca (Bibi). */
  restPose?: 'pawInMouth' | string;
}

type Pose = 'stand' | 'lying';

const color = (hex: string) => Phaser.Display.Color.HexStringToColor(hex).color;
const lighter = (hex: string, amount: number) => Phaser.Display.Color.HexStringToColor(hex).lighten(amount).color;
const darker = (hex: string, amount: number) => Phaser.Display.Color.HexStringToColor(hex).darken(amount).color;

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
    // "!" de quando sai correndo atrás do chamado (a melancia da Bibi).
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

  /** `step` é quanto o cachorro andou neste quadro; `state` decide a pose (ex.: deitada descansando). */
  update(step: Point, state: DogState = 'wandering'): void {
    const moving = step.x !== 0 || step.y !== 0;
    if (state === 'eating') this.facingLeft = false; // a fatia fica à direita, na frente do focinho
    else if (step.x < -0.01) this.facingLeft = true;
    else if (step.x > 0.01) this.facingLeft = false;
    this.setPose(state === 'resting' && !moving && this.look.restPose ? 'lying' : 'stand');
    const s = this.look.size;
    this.body.setScale(this.facingLeft ? -s : s, s);
    this.walked = moving ? this.walked + Math.hypot(step.x, step.y) : 0;
    const hop = state === 'running' ? 4 : 2.4;
    this.body.y = moving ? -Math.abs(Math.sin(this.walked / 7)) * hop * s : 0;
    this.alert.setVisible(state === 'running');
    this.root.setDepth(this.root.y);
  }

  private setPose(pose: Pose): void {
    if (pose === this.pose) return;
    this.pose = pose;
    const g = this.body;
    g.clear();
    if (this.look.style === 'poodle') {
      if (pose === 'lying' && this.look.restPose === 'pawInMouth') this.drawPoodleLyingPawInMouth(g);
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
}
