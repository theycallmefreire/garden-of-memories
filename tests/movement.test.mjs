import test from 'node:test';
import assert from 'node:assert/strict';
import { movePlayer } from '../src/game/movement.ts';
import { KeyboardControls } from '../src/game/controls.ts';
import garden from '../src/content/garden.json' with { type: 'json' };

const bounds = { left: -1000, right: 1000, top: -1000, bottom: 1000 };
test('um segundo a 30 e 60 FPS percorre a mesma distância', () => {
  const walk = (fps) => {
    let position = { x: 0, y: 0 };
    for (let i = 0; i < fps; i++) position = movePlayer(position, { x: 1, y: 0 }, 160, 1000 / fps, bounds);
    return position;
  };
  assert.ok(Math.abs(walk(30).x - 160) < 1e-9);
  assert.ok(Math.abs(walk(60).x - 160) < 1e-9);
});
test('diagonal não aumenta velocidade; direção zero não move', () => {
  const diagonal = movePlayer({ x: 0, y: 0 }, { x: 1, y: -1 }, 160, 1000, bounds);
  assert.ok(Math.abs(Math.hypot(diagonal.x, diagonal.y) - 160) < 1e-9);
  assert.deepEqual(movePlayer({ x: 4, y: 7 }, { x: 0, y: 0 }, 160, 1000, bounds), { x: 4, y: 7 });
});
test('limites seguram o visitante nas quatro bordas e permitem deslizar', () => {
  const b = garden.walkableBounds;
  for (const [direction, expected] of [
    [{ x: -1, y: -1 }, { x: b.left, y: b.top }],
    [{ x: 1, y: 1 }, { x: b.right, y: b.bottom }],
  ]) assert.deepEqual(movePlayer(garden.playerSpawn, direction, 160, 100000, b), expected);
  const slide = movePlayer({ x: b.left, y: 200 }, { x: -1, y: 1 }, 160, 100, b);
  assert.equal(slide.x, b.left);
  assert.ok(slide.y > 200);
});
test('ponto inicial cabe no terreno', () => {
  assert.deepEqual(movePlayer(garden.playerSpawn, { x: 0, y: 0 }, 160, 16, garden.walkableBounds), garden.playerSpawn);
});
test('controles cancelam ao soltar tecla, perder foco, ocultar aba e sair do jardim', () => {
  const browser = new EventTarget();
  const page = new EventTarget();
  const host = new EventTarget();
  page.activeElement = host;
  host.contains = (element) => element === host;
  host.focus = () => { page.activeElement = host; };
  const controls = new KeyboardControls(host, browser, page);
  const key = (type, code) => {
    const event = new Event(type, { cancelable: true });
    Object.defineProperty(event, 'code', { value: code });
    browser.dispatchEvent(event);
  };
  key('keydown', 'KeyD');
  assert.deepEqual(controls.direction(), { x: 1, y: 0 });
  key('keydown', 'KeyA');
  assert.equal(controls.direction().x, 0);
  key('keyup', 'KeyA');
  key('keyup', 'KeyD');
  assert.equal(controls.direction().x, 0);
  for (const [target, event] of [[browser, 'blur'], [page, 'visibilitychange'], [host, 'focusout']]) {
    key('keydown', 'KeyW');
    target.dispatchEvent(new Event(event));
    assert.deepEqual(controls.direction(), { x: 0, y: 0 });
  }
  page.activeElement = null;
  key('keydown', 'KeyD');
  assert.equal(controls.direction().x, 0);
  controls.destroy();
  page.activeElement = host;
  key('keydown', 'KeyD');
  assert.equal(controls.direction().x, 0);
});
