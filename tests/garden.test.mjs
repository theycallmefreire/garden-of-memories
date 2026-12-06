import test from 'node:test';
import assert from 'node:assert/strict';
import { createWalkable, distanceToOutline, insideOutline, smoothOutline } from '../src/game/terrain.ts';
import { moveVisitor } from '../src/game/movement.ts';
import { renderScale, viewZoom } from '../src/game/view.ts';
import garden from '../src/content/garden.json' with { type: 'json' };

const outline = smoothOutline(garden.island.outline);
const trunks = garden.trees.map((t) => ({ x: t.x, y: t.y, radius: t.trunkRadius }));
const walkable = createWalkable(outline, garden.island.edgeMargin, garden.visitor.footRadius, trunks);
const { canStand, pushOut } = walkable;

test('contorno suavizado continua fechado e contém o centro', () => {
  assert.equal(outline.length, garden.island.outline.length * 8);
  assert.ok(insideOutline({ x: 1800, y: 1400 }, outline));
  assert.ok(!insideOutline({ x: 10, y: 10 }, outline));
});

test('ponto inicial é caminhável', () => {
  assert.ok(canStand(garden.visitor.spawn));
});

test('ilha cabe no mundo e deixa céu visível em volta', () => {
  for (const p of outline) {
    assert.ok(p.x > 300 && p.x < garden.world.width - 300, `x fora: ${p.x}`);
    assert.ok(p.y > 300 && p.y < garden.world.height - 300, `y fora: ${p.y}`);
  }
});

test('árvores ficam dentro da ilha e não se sobrepõem ao ponto inicial', () => {
  for (const tree of garden.trees) {
    assert.ok(insideOutline(tree, outline) && distanceToOutline(tree, outline) > tree.canopyRadius, tree.id);
    assert.ok(Math.hypot(tree.x - garden.visitor.spawn.x, tree.y - garden.visitor.spawn.y) > 100, tree.id);
  }
  assert.equal(new Set(garden.trees.map((t) => t.id)).size, garden.trees.length, 'ids repetidos');
});

test('caminhar muito em todas as direções nunca sai da ilha nem atravessa troncos', () => {
  const directions = [];
  for (let i = 0; i < 16; i++) directions.push({ x: Math.cos((i * Math.PI) / 8), y: Math.sin((i * Math.PI) / 8) });
  for (const direction of directions) {
    let p = { ...garden.visitor.spawn };
    for (let frame = 0; frame < 60 * 30; frame++) {
      p = moveVisitor(p, direction, garden.visitor.speed, 50, canStand, pushOut);
      assert.ok(canStand(p));
    }
    const touchingTrunk = trunks.some((t) => Math.hypot(p.x - t.x, p.y - t.y) < t.radius + garden.visitor.footRadius + 6);
    assert.ok(touchingTrunk || distanceToOutline(p, outline) < garden.island.edgeMargin + 10, 'deveria terminar encostado na borda ou num tronco');
  }
});

test('tronco bloqueia quem anda direto contra ele', () => {
  const tree = garden.trees[0];
  let p = { x: tree.x - 120, y: tree.y }; // exatamente de frente: para
  for (let frame = 0; frame < 200; frame++) p = moveVisitor(p, { x: 1, y: 0 }, 160, 16, canStand, pushOut);
  assert.ok(p.x < tree.x - tree.trunkRadius - garden.visitor.footRadius + 0.001);
  assert.ok(p.x > tree.x - tree.trunkRadius - garden.visitor.footRadius - 6, 'deveria encostar no tronco');
});

test('quem bate de lado num tronco contorna em vez de travar', () => {
  const tree = garden.trees[0];
  let p = { x: tree.x - 120, y: tree.y - 10 };
  for (let frame = 0; frame < 120; frame++) p = moveVisitor(p, { x: 1, y: 0 }, 160, 16, canStand, pushOut);
  assert.ok(p.x > tree.x + 20, `ficou preso em x=${p.x.toFixed(1)}`);
});

test('desviar nunca é mais rápido que andar reto', () => {
  const wall = (q) => q.x <= 0;
  const start = { x: 0, y: 0 };
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16;
    const p = moveVisitor(start, { x: Math.cos(a), y: Math.sin(a) }, 160, 100, wall);
    assert.ok(Math.hypot(p.x, p.y) <= 16 + 1e-9);
  }
});

test('zoom: celular mostra o visitante maior e computador fica no limite', () => {
  const phone = viewZoom(390, 844, garden.camera);
  const landscape = viewZoom(844, 390, garden.camera);
  const desktop = viewZoom(1280, 800, garden.camera);
  assert.equal(phone, landscape);
  assert.ok(phone > 0.8, `celular pequeno demais: ${phone}`);
  assert.equal(desktop, garden.camera.maxZoom);
  assert.equal(viewZoom(100, 100, garden.camera), garden.camera.minZoom);
  assert.equal(renderScale(3), 2);
  assert.equal(renderScale(1), 1);
  assert.equal(renderScale(undefined), 1);
});
