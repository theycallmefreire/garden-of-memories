import Phaser from 'phaser';
import type { Point } from './movement';

/**
 * Cachorro PROVISÓRIO desenhado com formas simples, em silhueta de lado. Será trocado pelos
 * desenhos do primo do autor; só a aparência muda — posição (pés), profundidade e direção
 * continuam valendo.
 */
export class ProvisionalDog {
  readonly root: Phaser.GameObjects.Container;
  private body: Phaser.GameObjects.Graphics;
  private facingLeft = false;
  private walked = 0;

  constructor(scene: Phaser.Scene, at: Point) {
    const shadow = scene.add.graphics();
    shadow.fillStyle(0x364b36, 0.22);
    shadow.fillEllipse(0, 0, 36, 11);
    this.body = scene.add.graphics();
    this.root = scene.add.container(at.x, at.y, [shadow, this.body]);
    this.draw();
  }

  /** `step` é quanto o cachorro andou neste quadro; vira para o lado em que anda. */
  update(step: Point): void {
    const moving = step.x !== 0 || step.y !== 0;
    if (step.x < -0.01) this.facingLeft = true;
    else if (step.x > 0.01) this.facingLeft = false;
    this.body.setScale(this.facingLeft ? -1 : 1, 1);
    this.walked = moving ? this.walked + Math.hypot(step.x, step.y) : 0;
    this.body.y = moving ? -Math.abs(Math.sin(this.walked / 7)) * 2.4 : 0;
    this.root.setDepth(this.root.y);
  }

  private draw(): void {
    const g = this.body;
    g.clear();
    g.fillStyle(0x6b4a35);
    g.fillRoundedRect(-15, -6, 5, 11, 2);
    g.fillRoundedRect(7, -6, 5, 11, 2);
    g.fillStyle(0xb98a5e);
    g.fillEllipse(0, -12, 34, 17);
    g.lineStyle(4, 0xb98a5e);
    g.lineBetween(-16, -16, -25, -25);
    g.fillCircle(15, -18, 10);
    g.fillStyle(0x8a6240);
    g.fillEllipse(17, -26, 7, 11);
    g.fillStyle(0xf1e3ce);
    g.fillEllipse(22, -16, 8, 6);
    g.fillStyle(0x4d463d);
    g.fillCircle(25, -16, 1.3);
  }
}
