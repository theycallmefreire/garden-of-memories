import Phaser from 'phaser';
import type { Point } from './movement';

type Facing = 'down' | 'up' | 'side';

/**
 * Visitante PROVISÓRIO desenhado com formas simples. Será trocado pelos sprites do primo;
 * só a aparência muda — posição (pés), profundidade e direção continuam valendo.
 */
export class ProvisionalVisitor {
  readonly root: Phaser.GameObjects.Container;
  private body: Phaser.GameObjects.Graphics;
  private facing: Facing = 'down';
  private walked = 0;

  constructor(scene: Phaser.Scene, at: Point) {
    const shadow = scene.add.graphics();
    shadow.fillStyle(0x364b36, 0.22);
    shadow.fillEllipse(0, 0, 30, 10);
    this.body = scene.add.graphics();
    this.root = scene.add.container(at.x, at.y, [shadow, this.body]);
    this.draw();
  }

  /** Atualiza direção e um balanço simples de passo. `step` é quanto andou neste quadro. */
  update(step: Point): void {
    const moving = step.x !== 0 || step.y !== 0;
    let facing = this.facing;
    if (moving) facing = Math.abs(step.x) > Math.abs(step.y) ? 'side' : step.y < 0 ? 'up' : 'down';
    if (step.x !== 0) this.body.setScale(step.x < 0 ? -1 : 1, 1);
    if (facing !== this.facing) {
      this.facing = facing;
      this.draw();
    }
    this.walked = moving ? this.walked + Math.hypot(step.x, step.y) : 0;
    this.body.y = moving ? -Math.abs(Math.sin(this.walked / 9)) * 3 : 0;
    this.root.setDepth(this.root.y);
  }

  private draw(): void {
    const g = this.body;
    g.clear();
    const stride = this.facing === 'side' ? 3 : 0;
    g.lineStyle(5, 0x4c5260);
    g.lineBetween(-5 + stride, -13, -6 + stride, -2);
    g.lineBetween(5 - stride, -13, 6 - stride, -2);
    g.fillStyle(0xc9816d);
    g.fillRoundedRect(-12, -31, 24, 23, 7);
    g.fillStyle(0xf2d8b6);
    g.fillCircle(0, -39, 11);
    g.fillStyle(0x695347);
    if (this.facing === 'up') {
      g.fillCircle(0, -41, 11);
    } else {
      g.fillEllipse(this.facing === 'side' ? -3 : 0, -47, 21, 9);
      g.fillStyle(0x4d463d);
      if (this.facing === 'side') g.fillCircle(6, -39, 1.3);
      else {
        g.fillCircle(-4, -39, 1.2);
        g.fillCircle(4, -39, 1.2);
      }
    }
  }
}
