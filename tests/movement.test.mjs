import test from 'node:test';
import assert from 'node:assert/strict';
import { moveVisitor, stepFor } from '../src/game/movement.ts';
import { KeyboardControls } from '../src/game/controls.ts';

const anywhere = () => true;
const near = (a, b) => Math.abs(a - b) < 1e-9;

test('um segundo a 30 e 60 FPS percorre a mesma distância', () => {
  const walk = (fps) => {
    let position = { x: 0, y: 0 };
    for (let i = 0; i < fps; i++) position = moveVisitor(position, { x: 1, y: 0 }, 160, 1000 / fps, anywhere);
    return position;
  };
  assert.ok(near(walk(30).x, 160));
  assert.ok(near(walk(60).x, 160));
});

test('diagonal não aumenta velocidade; direção zero não move', () => {
  const diagonal = stepFor({ x: 1, y: -1 }, 160, 1000);
  assert.ok(near(Math.hypot(diagonal.x, diagonal.y), 160));
  assert.deepEqual(moveVisitor({ x: 4, y: 7 }, { x: 0, y: 0 }, 160, 1000, anywhere), { x: 4, y: 7 });
});

test('intensidade do manche de toque é proporcional (até 1); acima disso é sempre velocidade máxima', () => {
  const half = stepFor({ x: 0.5, y: 0 }, 160, 1000);
  assert.ok(near(half.x, 80));
  const full = stepFor({ x: 1, y: 0 }, 160, 1000);
  assert.ok(near(full.x, 160));
  const beyond = stepFor({ x: 2, y: 0 }, 160, 1000); // teclado nunca passa de 1, mas a função não deve acelerar
  assert.ok(near(beyond.x, 160));
});

test('parede bloqueia o avanço, mas o visitante desliza ao longo dela', () => {
  const leftWall = (p) => p.x >= 0;
  const slide = moveVisitor({ x: 0, y: 0 }, { x: -1, y: 1 }, 160, 100, leftWall);
  assert.equal(slide.x, 0);
  assert.ok(slide.y > 0);
  assert.deepEqual(moveVisitor({ x: 0, y: 0 }, { x: -1, y: 0 }, 160, 100, leftWall), { x: 0, y: 0 });
});

test('passos menores deixam encostar na parede sem atravessar', () => {
  const wall = (p) => p.x <= 10;
  const moved = moveVisitor({ x: 0, y: 0 }, { x: 1, y: 0 }, 160, 100, wall); // passo inteiro = 16
  assert.ok(moved.x > 0 && moved.x <= 10);
});

test('controles: WASD e setas, cancelamento ao soltar, perder foco, ocultar aba e sair do jardim', () => {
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

  key('keydown', 'ArrowUp');
  assert.deepEqual(controls.direction(), { x: 0, y: -1 });
  key('keydown', 'KeyW'); // mesma direção por duas teclas não dobra a velocidade
  assert.deepEqual(controls.direction(), { x: 0, y: -1 });
  key('keyup', 'ArrowUp');
  key('keyup', 'KeyW');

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
