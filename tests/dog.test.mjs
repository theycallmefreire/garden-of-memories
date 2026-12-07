import test from 'node:test';
import assert from 'node:assert/strict';
import { Dog } from '../src/game/dog.ts';
import { createWalkable, insideOutline, smoothOutline } from '../src/game/terrain.ts';
import garden from '../src/content/garden.json' with { type: 'json' };
import dogs from '../src/content/dogs.json' with { type: 'json' };

const outline = smoothOutline(garden.island.outline);
const trunks = garden.trees.map((t) => ({ x: t.x, y: t.y, radius: t.trunkRadius }));
const walkableFor = (dog) => createWalkable(outline, garden.island.edgeMargin, dog.behavior.footRadius, trunks);

/** Gerador pseudoaleatório simples e determinístico (mulberry32), para os testes serem repetíveis. */
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const far = { x: 100, y: 100 }; // visitante longe, fora da ilha: não atrapalha o passeio
const config = dogs[0];

test('cadastro de cachorros: ids únicos, cachorro de teste marcado, nascimento caminhável', () => {
  assert.ok(dogs.length >= 1);
  assert.equal(new Set(dogs.map((d) => d.id)).size, dogs.length, 'ids repetidos');
  for (const dog of dogs) {
    assert.ok(walkableFor(dog).canStand(dog.spawn), `${dog.id} nasce em lugar não caminhável`);
    const b = dog.behavior;
    assert.ok(b.restMs[0] <= b.restMs[1] && b.wanderMs[0] <= b.wanderMs[1], `${dog.id}: faixas invertidas`);
    assert.ok(b.followDistance < b.approachRadius && b.approachRadius < b.loseInterestRadius, `${dog.id}: raios fora de ordem`);
    assert.ok((b.followSpeed ?? b.speed) >= b.speed, `${dog.id}: acompanhar não pode ser mais lento que passear`);
    for (const key of ['followMs', 'cooldownMs']) {
      assert.ok(Array.isArray(b[key]) && b[key].length === 2 && b[key][0] > 0 && b[key][0] <= b[key][1], `${dog.id}: ${key} inválido`);
    }
  }
  assert.ok(dogs.some((d) => d.test === true), 'o cachorro provisório precisa estar marcado como teste');
});

test('cada cachorro tem aparência própria e, se tiver chamado, o lugar dele é caminhável', () => {
  for (const dog of dogs) {
    const a = dog.appearance;
    assert.ok(a && a.size > 0.3 && a.size < 2, `${dog.id}: porte inválido`);
    for (const key of ['coat', 'ears', 'muzzle']) assert.match(a[key], /^#[0-9a-f]{6}$/i, `${dog.id}: cor ${key}`);
    assert.ok(['ele', 'ela'].includes(dog.pronoun), `${dog.id}: pronome`);
    if (a.patches) assert.match(a.patches, /^#[0-9a-f]{6}$/i, `${dog.id}: cor das manchas`);
    for (const t of dog.behavior.treats ?? []) {
      assert.ok(walkableFor(dog).canStand(t), `${dog.id}: ${t.name} em lugar não caminhável`);
      assert.ok(t.speed > dog.behavior.speed, `${dog.id}: ir até ${t.name} deveria ser mais rápido que o passeio`);
      assert.ok(['eat', 'rub', 'sit'].includes(t.action ?? 'eat'), `${dog.id}: ação ${t.action}`);
      assert.ok(['always', 'during'].includes(t.show ?? 'during'), `${dog.id}: show ${t.show}`);
      for (const key of ['everyMs', 'stayMs']) assert.ok(t[key][0] > 0 && t[key][0] <= t[key][1], `${dog.id}: ${key}`);
    }
    const r = dog.behavior;
    if (r.rollChance !== undefined) assert.ok(r.rollChance >= 0 && r.rollChance <= 1 && r.rollMs?.length === 2, `${dog.id}: rolar`);
  }
  // Cachorros reais não nascem em cima uns dos outros.
  for (let i = 0; i < dogs.length; i++)
    for (let j = i + 1; j < dogs.length; j++)
      assert.ok(Math.hypot(dogs[i].spawn.x - dogs[j].spawn.x, dogs[i].spawn.y - dogs[j].spawn.y) > 200, `${dogs[i].id} e ${dogs[j].id} nascem colados`);
});

test('Bibi: anda pouco, e quando o carro da melancia passa ela corre até lá, fica comendo e depois descansa', () => {
  const bibi = dogs.find((d) => d.id === 'bibi');
  assert.ok(bibi, 'Bibi não cadastrada');
  const b = bibi.behavior;
  const test = dogs.find((d) => d.test);
  assert.ok(b.speed < test.behavior.speed && b.restMs[0] > test.behavior.restMs[1], 'deveria ser mais parada que o cachorro de teste');
  const melancia = b.treats.find((t) => t.name === 'melancia');
  // Encurta só a espera pelo carro, para o teste não durar 1 minuto.
  const config = { ...bibi, behavior: { ...b, treats: [{ ...melancia, everyMs: [3000, 3000] }] } };
  const walkable = walkableFor(bibi);
  const dog = new Dog(config, walkable, seeded(8));
  const states = new Set();
  let prev = { ...dog.position };
  let maxStep = 0;
  let ate = false;
  for (let frame = 0; frame < 60 * 30 && !(ate && dog.state === 'resting'); frame++) {
    dog.update(1000 / 60, far);
    states.add(dog.state);
    maxStep = Math.max(maxStep, Math.hypot(dog.position.x - prev.x, dog.position.y - prev.y));
    prev = { ...dog.position };
    assert.ok(walkable.canStand(dog.position));
    if (dog.state === 'eating') {
      ate = true;
      assert.ok(Math.hypot(dog.position.x - melancia.x, dog.position.y - melancia.y) < 8, 'comendo longe da melancia');
      assert.equal(dog.activeTreat.name, 'melancia');
      assert.equal(dog.onTreat, true);
    }
  }
  assert.ok(states.has('running') && ate, 'não correu até a melancia');
  assert.equal(dog.state, 'resting', 'depois de comer deveria descansar');
  assert.ok(maxStep > b.speed / 60 + 1, 'a corrida deveria ser mais rápida que o passeio');
  assert.ok(maxStep <= melancia.speed / 60 + 1e-6, 'teletransporte');
  assert.equal(dog.activeTreat, null);
});

test('o chamado vence o acompanhamento: a Bibi larga o visitante para ir atrás da melancia', () => {
  const bibi = dogs.find((d) => d.id === 'bibi');
  const config = { ...bibi, behavior: { ...bibi.behavior, treats: bibi.behavior.treats.map((t) => ({ ...t, everyMs: [2000, 2000] })) } };
  const dog = new Dog(config, walkableFor(bibi), seeded(9));
  const visitor = { x: bibi.spawn.x + 60, y: bibi.spawn.y };
  dog.update(1000 / 60, visitor);
  assert.equal(dog.state, 'following');
  for (let frame = 0; frame < 60 * 3; frame++) dog.update(1000 / 60, visitor);
  assert.ok(dog.onTreat, `deveria ter saído correndo (estado: ${dog.state})`);
});

test('nova sessão começa sempre no mesmo lugar', () => {
  const a = new Dog(config, walkableFor(config), seeded(1));
  const b = new Dog(config, walkableFor(config), seeded(999));
  assert.deepEqual(a.position, config.spawn);
  assert.deepEqual(b.position, config.spawn);
});

test('alterna descanso e passeio, e decide em intervalos (não a cada quadro)', () => {
  const dog = new Dog(config, walkableFor(config), seeded(7));
  const states = [];
  let changes = 0;
  let last = dog.state;
  for (let frame = 0; frame < 60 * 60; frame++) { // 1 minuto a 60 FPS
    dog.update(1000 / 60, far);
    if (dog.state !== last) { changes++; last = dog.state; }
    states.push(dog.state);
  }
  assert.ok(states.includes('resting') && states.includes('wandering'), 'deveria descansar e passear');
  // Em 1 minuto, com descanso de 1,5–4 s e passeio de até 5 s, o número de trocas é pequeno.
  assert.ok(changes >= 4 && changes <= 80, `trocas de estado fora do esperado: ${changes}`);
});

test('passeando por 5 minutos nunca sai da ilha, nunca entra num tronco e fica perto de onde nasceu', () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const walkable = walkableFor(config);
    const dog = new Dog(config, walkable, seeded(seed));
    let moved = 0;
    let prev = { ...dog.position };
    for (let frame = 0; frame < 60 * 300; frame++) {
      dog.update(1000 / 60, far);
      assert.ok(walkable.canStand(dog.position), `semente ${seed}: posição inválida ${JSON.stringify(dog.position)}`);
      const jump = Math.hypot(dog.position.x - prev.x, dog.position.y - prev.y);
      assert.ok(jump <= (config.behavior.speed / 60) + 1e-6, `semente ${seed}: teletransporte de ${jump}`);
      moved += jump;
      prev = { ...dog.position };
    }
    const fromHome = Math.hypot(dog.position.x - config.spawn.x, dog.position.y - config.spawn.y);
    assert.ok(moved > 200, `semente ${seed}: quase não andou (${moved.toFixed(0)})`);
    assert.ok(fromHome <= config.behavior.wanderRadius + 40, `semente ${seed}: foi longe demais (${fromHome.toFixed(0)})`);
  }
});

test('visitante perto: o cachorro acompanha, mantém distância e não encosta', () => {
  const dog = new Dog(config, walkableFor(config), seeded(3));
  // Visitante aparece um pouco além da distância de acompanhamento, mas dentro do raio de aproximação.
  const visitor = { x: config.spawn.x + config.behavior.approachRadius - 10, y: config.spawn.y };
  for (let frame = 0; frame < 60 * 5; frame++) dog.update(1000 / 60, visitor);
  assert.equal(dog.state, 'following');
  const d = Math.hypot(dog.position.x - visitor.x, dog.position.y - visitor.y);
  assert.ok(Math.abs(d - config.behavior.followDistance) < 8, `distância mantida ${d.toFixed(1)}`);
});

test('acompanha o visitante andando e volta a passear quando ele se afasta', () => {
  const walkable = walkableFor(config);
  const dog = new Dog(config, walkable, seeded(5));
  let visitor = { x: config.spawn.x + 100, y: config.spawn.y };
  for (let frame = 0; frame < 60; frame++) dog.update(1000 / 60, visitor);
  assert.equal(dog.state, 'following');

  // Visitante caminha devagar para a esquerda; o cachorro vai junto.
  for (let frame = 0; frame < 60 * 4; frame++) {
    visitor = { x: visitor.x - 60 / 60, y: visitor.y };
    dog.update(1000 / 60, visitor);
  }
  assert.equal(dog.state, 'following');
  const d = Math.hypot(dog.position.x - visitor.x, dog.position.y - visitor.y);
  assert.ok(d < config.behavior.followDistance + 30, `ficou para trás: ${d.toFixed(1)}`);

  // Visitante "some" de perto: o cachorro desiste e volta ao ciclo normal.
  dog.update(1000 / 60, far);
  assert.equal(dog.state, 'resting');
  let wandered = false;
  for (let frame = 0; frame < 60 * 10 && !wandered; frame++) {
    dog.update(1000 / 60, far);
    wandered = dog.state === 'wandering';
  }
  assert.ok(wandered, 'deveria voltar a passear');
});

test('visitante andando sem parar em velocidade normal acaba despistando o cachorro', () => {
  const dog = new Dog(config, walkableFor(config), seeded(11));
  let visitor = { x: config.spawn.x + 100, y: config.spawn.y };
  for (let frame = 0; frame < 60; frame++) dog.update(1000 / 60, visitor);
  assert.equal(dog.state, 'following');
  const lag = 160 - (config.behavior.followSpeed ?? config.behavior.speed);
  assert.ok(lag >= 15, 'o trote precisa ser visivelmente mais lento que o visitante');
  // Ida e volta numa linha reta dentro da ilha, a 160/s, até o cachorro desistir (máx. 30 s).
  let dir = -1;
  let frames = 0;
  while (dog.state === 'following' && frames < 60 * 30) {
    visitor = { x: visitor.x + (dir * 160) / 60, y: visitor.y };
    if (visitor.x < 1000 || visitor.x > 2700) dir = -dir;
    dog.update(1000 / 60, visitor);
    frames++;
  }
  assert.notEqual(dog.state, 'following', 'nunca desistiu');
});

test('acompanhando parado: cansa depois do tempo sorteado, ignora o visitante um tempo e depois volta a seguir', () => {
  const b = config.behavior;
  const dog = new Dog(config, walkableFor(config), seeded(4));
  const visitor = { x: config.spawn.x + 100, y: config.spawn.y };
  let frames = 0;
  dog.update(1000 / 60, visitor);
  assert.equal(dog.state, 'following');
  while (dog.state === 'following' && frames < 60 * 60) { dog.update(1000 / 60, visitor); frames++; }
  const followedMs = (frames * 1000) / 60;
  assert.ok(followedMs >= b.followMs[0] - 50 && followedMs <= b.followMs[1] + 50, `acompanhou ${followedMs.toFixed(0)} ms`);

  // Logo depois de cansar, mesmo com o visitante do lado, não volta a seguir antes do mínimo do descanso de atenção.
  let ignored = 0;
  while (dog.state !== 'following' && ignored < 60 * 60) { dog.update(1000 / 60, visitor); ignored++; }
  const ignoredMs = (ignored * 1000) / 60;
  assert.ok(ignoredMs >= b.cooldownMs[0] - 50, `voltou a seguir cedo demais: ${ignoredMs.toFixed(0)} ms`);
  assert.equal(dog.state, 'following', 'deveria voltar a seguir depois do intervalo');
});

test('parado no lugar de acompanhar, não treme', () => {
  const dog = new Dog(config, walkableFor(config), seeded(2));
  const visitor = { x: config.spawn.x + 100, y: config.spawn.y };
  for (let frame = 0; frame < 60 * 3; frame++) dog.update(1000 / 60, visitor);
  const settled = { ...dog.position };
  for (let frame = 0; frame < 60; frame++) dog.update(1000 / 60, visitor);
  assert.deepEqual(dog.position, settled);
});

test('destino atrás de uma parede não prende o cachorro: troca de destino sem teletransportar', () => {
  // Faixa proibida (parede) entre o cachorro e um destino válido do outro lado.
  const wallFrom = config.spawn.x + 20;
  const wallTo = config.spawn.x + 120;
  const walkable = {
    canStand: (p) => (p.x <= wallFrom || p.x >= wallTo) && insideOutline(p, outline),
    pushOut: (p) => (p.x > wallFrom && p.x < wallTo ? { x: wallFrom, y: p.y } : p),
  };
  // Sorteios: descanso mínimo; destino à direita no raio máximo (atrás da parede); depois, à esquerda.
  const sequence = [0, 0, 0.999, 0];
  const random = () => (sequence.length ? sequence.shift() : 0.5);
  const dog = new Dog({ ...config, behavior: { ...config.behavior, wanderMs: [60000, 60000] } }, walkable, random);
  let prev = { ...dog.position };
  let touchedWall = false;
  let reachedLeft = false;
  for (let frame = 0; frame < 60 * 20; frame++) {
    dog.update(1000 / 60, far);
    const jump = Math.hypot(dog.position.x - prev.x, dog.position.y - prev.y);
    assert.ok(jump <= config.behavior.speed / 60 + 1e-6, 'teletransporte');
    prev = { ...dog.position };
    if (dog.position.x >= wallFrom - 0.5) touchedWall = true;
    if (dog.position.x < config.spawn.x - 40) reachedLeft = true;
  }
  assert.ok(touchedWall, 'deveria ter tentado ir até a parede');
  assert.ok(reachedLeft, 'deveria ter desistido do lado bloqueado e passeado para o outro lado');
});

test('Sadan: grandão, dorme muito, quase não liga para o visitante', () => {
  const sadan = dogs.find((d) => d.id === 'sadan');
  assert.ok(sadan, 'Sadan não cadastrado');
  const b = sadan.behavior;
  assert.ok(sadan.appearance.size >= 1.4, 'deveria ser o maior');
  assert.ok(dogs.every((d) => d.appearance.size <= sadan.appearance.size), 'deveria ser o maior de todos');
  assert.equal(sadan.appearance.mark, 'fingerprint');
  assert.ok(b.restMs[0] >= 10000, 'deveria dormir bastante');
  assert.ok(b.approachRadius <= 110 && b.followMs[1] <= 6000, 'deveria ligar pouco para o visitante');
  assert.deepEqual(b.treats.map((t) => [t.name, t.action, t.show]), [['rede', 'rub', 'always'], ['cadeira', 'sit', 'always']]);
});

test('Sadan vai se esfregar embaixo da rede e sentar na cadeira, uma mania por vez', () => {
  const sadan = dogs.find((d) => d.id === 'sadan');
  const b = sadan.behavior;
  const config = { ...sadan, behavior: { ...b, rollChance: 0, treats: b.treats.map((t, i) => ({ ...t, everyMs: [2000 + i * 25000, 2000 + i * 25000], stayMs: [3000, 3000] })) } };
  const walkable = walkableFor(sadan);
  const dog = new Dog(config, walkable, seeded(12));
  const done = [];
  let prev = { ...dog.position };
  for (let frame = 0; frame < 60 * 90 && done.length < 2; frame++) {
    dog.update(1000 / 60, far);
    assert.ok(walkable.canStand(dog.position));
    const step = Math.hypot(dog.position.x - prev.x, dog.position.y - prev.y);
    assert.ok(step <= Math.max(...b.treats.map((t) => t.speed)) / 60 + 1e-6, 'teletransporte');
    prev = { ...dog.position };
    const t = dog.activeTreat;
    if (dog.state === 'eating' && t && done.at(-1) !== t.name) {
      assert.ok(Math.hypot(dog.position.x - t.x, dog.position.y - t.y) < 8, `${t.name}: longe do lugar`);
      done.push(t.name);
    }
  }
  assert.deepEqual(done, ['rede', 'cadeira']);
});

test('rolar de barriga pra cima acontece no começo do descanso, às vezes, e termina antes do descanso', () => {
  const sadan = dogs.find((d) => d.id === 'sadan');
  const config = { ...sadan, behavior: { ...sadan.behavior, treats: [] } };
  let rolls = 0;
  let rests = 0;
  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
    const dog = new Dog(config, walkableFor(sadan), seeded(seed));
    let wasResting = false;
    let rolledThisRest = false;
    for (let frame = 0; frame < 60 * 120; frame++) {
      dog.update(1000 / 60, far);
      const resting = dog.state === 'resting';
      if (resting && !wasResting) { rests++; rolledThisRest = false; }
      if (dog.rolling && !rolledThisRest) { rolls++; rolledThisRest = true; }
      if (dog.rolling) assert.equal(dog.state, 'resting');
      wasResting = resting;
    }
  }
  assert.ok(rests > 10 && rolls > 0 && rolls < rests, `rolou ${rolls} de ${rests} descansos`);
});
