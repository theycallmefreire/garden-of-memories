import test from 'node:test';
import assert from 'node:assert/strict';
import { TouchControls } from '../src/game/touch.ts';

/** Elemento falso mínimo: EventTarget (para os listeners) + o que o TouchControls usa de DOM. */
function fakeElement() {
  const el = new EventTarget();
  el.style = {};
  el.classList = { list: new Set(), add(c) { this.list.add(c); }, remove(c) { this.list.delete(c); } };
  el.children = [];
  el.appendChild = (child) => el.children.push(child);
  el.remove = () => {};
  return el;
}

function pointer(type, { id = 1, x = 0, y = 0, pointerType = 'touch' } = {}) {
  const event = new Event(type, { cancelable: true });
  Object.defineProperty(event, 'pointerId', { value: id });
  Object.defineProperty(event, 'clientX', { value: x });
  Object.defineProperty(event, 'clientY', { value: y });
  Object.defineProperty(event, 'pointerType', { value: pointerType });
  return event;
}

function setup() {
  const browser = new EventTarget();
  const page = new EventTarget();
  page.createElement = () => fakeElement();
  const host = fakeElement();
  host.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 800 });
  host.setPointerCapture = () => {};
  const controls = new TouchControls(host, browser, page);
  return { browser, page, host, controls };
}

test('toque na metade de cima não ativa o manche (fica livre para tocar em cachorros)', () => {
  const { host, controls } = setup();
  host.dispatchEvent(pointer('pointerdown', { x: 100, y: 50 })); // metade de cima (altura 800)
  host.dispatchEvent(pointer('pointermove', { x: 150, y: 50 }));
  assert.deepEqual(controls.direction(), { x: 0, y: 0 });
});

test('arrastar na metade de baixo gera direção proporcional, com teto no raio máximo', () => {
  const { host, controls } = setup();
  host.dispatchEvent(pointer('pointerdown', { x: 100, y: 600 }));
  host.dispatchEvent(pointer('pointermove', { x: 128, y: 600 })); // 28px: metade do raio (56)
  let d = controls.direction();
  assert.ok(Math.abs(d.x - 0.5) < 1e-6 && d.y === 0);

  host.dispatchEvent(pointer('pointermove', { x: 100, y: 800 })); // bem além do raio, só para baixo
  d = controls.direction();
  assert.ok(Math.abs(d.y - 1) < 1e-6 && Math.abs(d.x) < 1e-6);
  assert.ok(Math.hypot(d.x, d.y) <= 1 + 1e-9);
});

test('soltar o dedo zera a direção e esconde o manche', () => {
  const { host, controls } = setup();
  host.dispatchEvent(pointer('pointerdown', { x: 100, y: 600 }));
  host.dispatchEvent(pointer('pointermove', { x: 140, y: 600 }));
  assert.notDeepEqual(controls.direction(), { x: 0, y: 0 });
  host.dispatchEvent(pointer('pointerup', { x: 140, y: 600 }));
  assert.deepEqual(controls.direction(), { x: 0, y: 0 });
});

test('segundo dedo é ignorado enquanto o primeiro está ativo', () => {
  const { host, controls } = setup();
  host.dispatchEvent(pointer('pointerdown', { id: 1, x: 100, y: 600 }));
  host.dispatchEvent(pointer('pointerdown', { id: 2, x: 300, y: 650 }));
  host.dispatchEvent(pointer('pointermove', { id: 2, x: 340, y: 650 }));
  assert.deepEqual(controls.direction(), { x: 0, y: 0 }); // o segundo dedo não moveu nada
  host.dispatchEvent(pointer('pointermove', { id: 1, x: 140, y: 600 }));
  assert.notDeepEqual(controls.direction(), { x: 0, y: 0 }); // o primeiro continua valendo
});

test('mouse/caneta não ativam o manche', () => {
  const { host, controls } = setup();
  host.dispatchEvent(pointer('pointerdown', { x: 100, y: 600, pointerType: 'mouse' }));
  host.dispatchEvent(pointer('pointermove', { x: 140, y: 600, pointerType: 'mouse' }));
  assert.deepEqual(controls.direction(), { x: 0, y: 0 });
});

test('perder foco, ocultar a aba e girar a tela zeram a direção no meio do arrasto', () => {
  for (const [target, event] of [['browser', 'blur'], ['page', 'visibilitychange'], ['browser', 'resize'], ['browser', 'orientationchange']]) {
    const scene = setup();
    scene.host.dispatchEvent(pointer('pointerdown', { x: 100, y: 600 }));
    scene.host.dispatchEvent(pointer('pointermove', { x: 140, y: 600 }));
    assert.notDeepEqual(scene.controls.direction(), { x: 0, y: 0 }, event);
    scene[target].dispatchEvent(new Event(event));
    assert.deepEqual(scene.controls.direction(), { x: 0, y: 0 }, event);
  }
});

test('destroy() limpa a direção e remove os listeners', () => {
  const { host, controls } = setup();
  host.dispatchEvent(pointer('pointerdown', { x: 100, y: 600 }));
  host.dispatchEvent(pointer('pointermove', { x: 140, y: 600 }));
  controls.destroy();
  assert.deepEqual(controls.direction(), { x: 0, y: 0 });
  host.dispatchEvent(pointer('pointerdown', { id: 9, x: 100, y: 600 }));
  host.dispatchEvent(pointer('pointermove', { id: 9, x: 140, y: 600 }));
  assert.deepEqual(controls.direction(), { x: 0, y: 0 });
});

test('se o navegador recusar capturar o dedo, o manche funciona mesmo assim (não trava)', () => {
  const { host, controls } = setup();
  host.setPointerCapture = () => { throw new Error('No active pointer with the given id is found.'); };
  host.dispatchEvent(pointer('pointerdown', { x: 100, y: 600 }));
  host.dispatchEvent(pointer('pointermove', { x: 128, y: 600 }));
  assert.ok(Math.abs(controls.direction().x - 0.5) < 1e-6);
  host.dispatchEvent(pointer('pointerup', { x: 128, y: 600 }));
  host.dispatchEvent(pointer('pointerdown', { id: 2, x: 100, y: 600 }));
  host.dispatchEvent(pointer('pointermove', { id: 2, x: 100, y: 628 }));
  assert.ok(Math.abs(controls.direction().y - 0.5) < 1e-6);
});
