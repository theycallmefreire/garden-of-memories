import Phaser from 'phaser';
import { GardenScene } from './game/GardenScene';
import { renderScale } from './game/view';
import './styles.css';

const host = document.getElementById('garden');
if (!host) throw new Error('Área do jardim não encontrada.');

const measure = () => ({
  scale: renderScale(window.devicePixelRatio),
  width: Math.max(1, host.clientWidth),
  height: Math.max(1, host.clientHeight),
});

const start = measure();
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: host,
  width: start.width * start.scale,
  height: start.height * start.scale,
  backgroundColor: '#dfecf2',
  scene: [GardenScene],
  // O Phaser suavizaria o tempo e o prenderia em 1/60 s nos primeiros quadros e ao voltar para a aba:
  // em aparelhos a 30 FPS o visitante andaria na metade da velocidade. O movimento já usa o tempo real.
  fps: { smoothStep: false },
  // Tamanho controlado aqui: o canvas acompanha a tela inteira e é desenhado em até 2x.
  scale: { mode: Phaser.Scale.NONE, zoom: 1 / start.scale },
});

const fit = () => {
  if (!game.isBooted || !game.canvas) return;
  const { scale, width, height } = measure();
  game.scale.setZoom(1 / scale);
  game.scale.resize(width * scale, height * scale);
  game.canvas.style.width = `${width}px`;
  game.canvas.style.height = `${height}px`;
};
game.events.once(Phaser.Core.Events.READY, fit);
new ResizeObserver(fit).observe(host);
// Mudar a janela de monitor pode trocar a densidade de pixels sem mudar o tamanho.
window.addEventListener('resize', fit);
