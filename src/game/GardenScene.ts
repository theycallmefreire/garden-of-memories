import Phaser from 'phaser';
import garden from '../content/garden.json';
import { KeyboardControls } from './controls';
import { movePlayer } from './movement';

export class GardenScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Graphics;
  private controls!: KeyboardControls;
  constructor() {
    super('garden');
  }

  create(): void {
    const drawing = this.add.graphics();
    drawing.fillStyle(0xffffff, 0.75);
    for (const [x, y] of [[60, 110], [150, 40], [750, 35], [900, 140], [60, 430], [800, 500]]) {
      drawing.fillEllipse(x, y, 150, 65);
      drawing.fillCircle(x, y - 20, 40);
    }
    const terrain = garden.terrain;
    drawing.fillStyle(0x7f9769, 1);
    drawing.fillRoundedRect(terrain.x, terrain.y + 8, terrain.width, terrain.height, 30);
    drawing.fillStyle(0xa9bd8e, 1);
    drawing.fillRoundedRect(terrain.x, terrain.y, terrain.width, terrain.height, 30);
    drawing.fillStyle(0xcbb397, 1);
    drawing.fillEllipse(460, 330, 260, 150);
    drawing.fillEllipse(550, 290, 180, 100);
    drawing.lineStyle(2, 0x839f6c, 0.7);
    for (const [x, y] of [[170, 160], [250, 370], [720, 180], [780, 390], [370, 190], [620, 420]]) {
      drawing.lineBetween(x - 5, y, x - 9, y - 8);
      drawing.lineBetween(x, y, x + 1, y - 12);
      drawing.lineBetween(x + 5, y, x + 10, y - 7);
    }

    this.player = this.add.graphics({ x: garden.playerSpawn.x, y: garden.playerSpawn.y });
    this.player.fillStyle(0x364b36, 0.18);
    this.player.fillEllipse(0, 0, 30, 10);
    this.player.lineStyle(5, 0x4c5260);
    this.player.lineBetween(-5, -13, -6, -2);
    this.player.lineBetween(5, -13, 6, -2);
    this.player.fillStyle(0xc9816d);
    this.player.fillRoundedRect(-12, -31, 24, 23, 7);
    this.player.fillStyle(0xf2d8b6);
    this.player.fillCircle(0, -39, 11);
    this.player.fillStyle(0x695347);
    this.player.fillEllipse(0, -47, 21, 9);
    this.player.fillStyle(0x4d463d);
    this.player.fillCircle(-4, -39, 1.2);
    this.player.fillCircle(4, -39, 1.2);

    const host = document.getElementById('garden');
    if (!host) throw new Error('Área do jardim não encontrada.');
    this.controls = new KeyboardControls(host);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.controls.destroy());
  }

  update(_time: number, delta: number): void {
    // Limita saltos após travamentos longos; em 30/60 FPS usa o tempo real do quadro.
    const next = movePlayer(this.player, this.controls.direction(), garden.playerSpeed, Math.min(delta, 50), garden.walkableBounds);
    this.player.setPosition(next.x, next.y);
  }
}
