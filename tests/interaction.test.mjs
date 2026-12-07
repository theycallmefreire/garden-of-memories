import test from 'node:test';
import assert from 'node:assert/strict';
import { hitTest, nearestWithin } from '../src/game/interaction.ts';
import { existsSync } from 'node:fs';
import { MemoryHistory, dogsOf, paragraphs } from '../src/game/memories.ts';
import garden from '../src/content/garden.json' with { type: 'json' };
import dogs from '../src/content/dogs.json' with { type: 'json' };
import memories from '../src/content/memories.json' with { type: 'json' };

const config = garden.interaction;
const visitor = { x: 1000, y: 1000 };
const near = { id: 'perto', position: { x: 1060, y: 1000 } };
const nearer = { id: 'mais-perto', position: { x: 1000, y: 1040 } };
const far = { id: 'longe', position: { x: 1300, y: 1000 } };

test('cachorro ao alcance: escolhe o mais próximo; fora do alcance: nenhum', () => {
  assert.equal(nearestWithin([near, far], visitor, config.radius)?.id, 'perto');
  assert.equal(nearestWithin([near, nearer, far], visitor, config.radius)?.id, 'mais-perto');
  assert.equal(nearestWithin([far], visitor, config.radius), null);
  assert.equal(nearestWithin([], visitor, config.radius), null);
});

test('o alcance cobre a distância em que o cachorro acompanha (dá para interagir com quem está te seguindo)', () => {
  for (const dog of dogs) assert.ok(config.radius > dog.behavior.followDistance + 10, dog.id);
});

test('clique/toque no corpo de um cachorro ao alcance abre; no chão vazio ou num cachorro longe, não', () => {
  const body = (d) => ({ x: d.position.x, y: d.position.y - config.bodyOffsetY });
  assert.equal(hitTest([near, far], body(near), visitor, config)?.id, 'perto');
  assert.equal(hitTest([near, far], body(far), visitor, config), null, 'cachorro fora do alcance não abre');
  assert.equal(hitTest([near], { x: near.position.x + 200, y: near.position.y }, visitor, config), null, 'chão vazio');
  // Toque entre dois cachorros ao alcance: vale o mais perto do dedo.
  const a = { id: 'a', position: { x: 1000, y: 1060 } };
  const b = { id: 'b', position: { x: 1030, y: 1060 } };
  assert.equal(hitTest([a, b], { x: 1024, y: 1060 - config.bodyOffsetY }, visitor, config)?.id, 'b');
});

test('cachorro grande tem área de clique maior e o corpo mais alto', () => {
  const big = { id: 'grande', position: { x: 1000, y: 1060 }, size: 1.6 };
  const tapHigh = { x: 1000, y: 1060 - config.bodyOffsetY * 1.6 - config.hitRadius * 1.3 };
  assert.equal(hitTest([big], tapHigh, visitor, config)?.id, 'grande');
  const small = { id: 'pequeno', position: { x: 1000, y: 1060 }, size: 1 };
  assert.equal(hitTest([small], tapHigh, visitor, config), null);
});

test('cadastro de lembranças: ids únicos, cachorro existente, tipo conhecido e conteúdo presente', () => {
  const dogIds = new Set(dogs.map((d) => d.id));
  assert.equal(new Set(memories.map((m) => m.id)).size, memories.length, 'ids repetidos');
  for (const m of memories) {
    const owners = dogsOf(m);
    assert.ok(owners.length > 0, `${m.id}: sem cachorro`);
    // Compartilhada pode citar um cachorro que ainda vai ser cadastrado (ex.: a Meg), mas pelo menos um precisa existir.
    assert.ok(owners.some((id) => dogIds.has(id)), `${m.id}: nenhum dos cachorros ${owners} existe`);
    for (const id of owners) assert.match(id, /^[a-z0-9-]+$/, `${m.id}: id de cachorro estranho "${id}"`);
    assert.ok(['text', 'photo', 'video'].includes(m.type), `${m.id}: tipo ${m.type}`);
    if (m.type === 'text') assert.ok(paragraphs(m.text).length > 0, `${m.id}: texto vazio`);
    if (m.type === 'photo') {
      assert.ok(m.src && existsSync(new URL(`../public/${m.src}`, import.meta.url)), `${m.id}: arquivo ${m.src} não existe em public/`);
      assert.ok(m.alt && m.alt.trim().length >= 10, `${m.id}: falta descrição (alt)`);
      assert.ok(m.width > 0 && m.height > 0, `${m.id}: falta largura/altura`);
    }
  }
  // Cachorro de teste só pode ter lembranças marcadas como teste.
  for (const dog of dogs.filter((d) => d.test)) {
    for (const m of memories.filter((x) => dogsOf(x).includes(dog.id))) assert.equal(m.test, true, `${m.id} deveria estar marcada como teste`);
  }
});

function memoryStore(initial = null) {
  const data = new Map(initial ? [[...initial.entries()][0]] : []);
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
}

test('sorteio: só lembranças do próprio cachorro, todas antes de repetir, nunca a mesma em seguida', () => {
  const list = [
    { id: 'a1', dogId: 'a', type: 'text', text: '1' },
    { id: 'a2', dogId: 'a', type: 'text', text: '2' },
    { id: 'a3', dogId: 'a', type: 'text', text: '3' },
    { id: 'b1', dogId: 'b', type: 'text', text: 'x' },
  ];
  const history = new MemoryHistory(memoryStore());
  let r = 0.37;
  const random = () => (r = (r * 9301 + 49297) % 233280 / 233280);
  const shown = [];
  for (let i = 0; i < 30; i++) shown.push(history.choose(list, 'a', random).id);
  assert.ok(shown.every((id) => id.startsWith('a')), 'mostrou lembrança de outro cachorro');
  for (let i = 0; i + 3 <= 30; i += 3) assert.equal(new Set(shown.slice(i, i + 3)).size, 3, `rodada ${i / 3} repetiu antes de mostrar todas`);
  for (let i = 1; i < shown.length; i++) assert.notEqual(shown[i], shown[i - 1], 'repetiu em seguida');
  assert.equal(history.choose(list, 'z'), null);
});

test('lembrança compartilhada aparece para os dois cachorros e, vista com um, conta como vista para o outro', () => {
  const list = [
    { id: 's1', dogId: 's', type: 'text', text: '1' },
    { id: 'junto', dogIds: ['s', 'm'], type: 'text', text: 'os dois' },
    { id: 'm1', dogId: 'm', type: 'text', text: '2' },
  ];
  const history = new MemoryHistory(memoryStore());
  const fromS = [history.choose(list, 's', () => 0).id, history.choose(list, 's', () => 0).id];
  assert.deepEqual([...fromS].sort(), ['junto', 's1']);
  assert.equal(history.choose(list, 'm', () => 0).id, 'm1', 'a compartilhada já foi vista pelo Sadan');
  assert.deepEqual(dogsOf(list[1]), ['s', 'm']);
  const real = memories.find((m) => m.id === 'sadan-meg-foto-01');
  assert.ok(real && dogsOf(real).includes('sadan') && dogsOf(real).includes('meg'));
});

test('cachorro com uma lembrança só: mostra sempre ela', () => {
  const history = new MemoryHistory(memoryStore());
  const list = [{ id: 'b1', dogId: 'b', type: 'text', text: 'x' }];
  for (let i = 0; i < 4; i++) assert.equal(history.choose(list, 'b').id, 'b1');
});

test('histórico guardado no navegador continua na próxima visita; se o navegador bloquear, funciona sem guardar', () => {
  const list = [
    { id: 'a1', dogId: 'a', type: 'text', text: '1' },
    { id: 'a2', dogId: 'a', type: 'text', text: '2' },
  ];
  const store = memoryStore();
  const first = new MemoryHistory(store).choose(list, 'a', () => 0).id;
  const nextVisit = new MemoryHistory(store).choose(list, 'a', () => 0).id;
  assert.notEqual(nextVisit, first, 'a próxima visita deveria mostrar a outra');

  const broken = { getItem: () => { throw new Error('bloqueado'); }, setItem: () => { throw new Error('cheio'); } };
  const history = new MemoryHistory(broken);
  assert.ok(history.choose(list, 'a'));
  const corrupt = { getItem: () => '{não é json', setItem: () => {} };
  assert.ok(new MemoryHistory(corrupt).choose(list, 'a'));
  assert.ok(new MemoryHistory(null).choose(list, 'a'));
});

test('texto vira parágrafos pela linha em branco e nunca é tratado como HTML', () => {
  assert.deepEqual(paragraphs('Primeiro.\n\n  Segundo,\ncom quebra.  \n\n\n'), ['Primeiro.', 'Segundo,\ncom quebra.']);
  assert.deepEqual(paragraphs(undefined), []);
  assert.deepEqual(paragraphs('<b>oi</b>'), ['<b>oi</b>']); // mantido literal; o painel usa textContent
});
