export interface Point { x: number; y: number }

/**
 * Deslocamento do quadro: velocidade constante em qualquer FPS e na diagonal. O comprimento
 * de `direction` até 1 é a intensidade (o manche de toque anda devagar quando o dedo está perto
 * do centro); acima de 1 (teclado, inclusive diagonal) sempre dá velocidade máxima.
 */
export function stepFor(direction: Point, speed: number, deltaMs: number): Point {
  const length = Math.hypot(direction.x, direction.y);
  if (length === 0) return { x: 0, y: 0 };
  const intensity = Math.min(1, length);
  const scale = ((speed * Math.max(0, deltaMs)) / 1000) * (intensity / length);
  return { x: direction.x * scale, y: direction.y * scale };
}

/** Desvios tentados quando o passo bate em algo: contornam troncos e bordas curvas, mas de frente o visitante para. */
const DETOURS = [Math.PI / 9, -Math.PI / 9, Math.PI / 4, -Math.PI / 4];

/**
 * Move até onde for permitido. Com `pushOut` (o jardim usa este), dá o passo e é empurrado para
 * fora do que encostou: desliza em volta de troncos e curvas e, de frente, para. Sem `pushOut`,
 * tenta deslizar só na horizontal ou só na vertical, desviar um pouco e, por fim, passos menores.
 */
export function moveVisitor(
  position: Point,
  direction: Point,
  speed: number,
  deltaMs: number,
  canStand: (point: Point) => boolean,
  pushOut?: (point: Point) => Point,
): Point {
  const step = stepFor(direction, speed, deltaMs);
  if (step.x === 0 && step.y === 0) return position;
  if (pushOut) {
    // Caminho principal: dar o passo e ser empurrado para fora do que encostou, sem ganhar velocidade.
    const pushed = pushOut({ x: position.x + step.x, y: position.y + step.y });
    const moved = Math.hypot(pushed.x - position.x, pushed.y - position.y);
    const limit = Math.hypot(step.x, step.y);
    const keep = moved > limit ? limit / moved : 1;
    const candidate = { x: position.x + (pushed.x - position.x) * keep, y: position.y + (pushed.y - position.y) * keep };
    if (moved > 1e-6 && canStand(candidate)) return candidate;
    return position;
  }
  for (const fraction of [1, 0.5, 0.25]) {
    const dx = step.x * fraction;
    const dy = step.y * fraction;
    const candidates = [
      { x: position.x + dx, y: position.y + dy },
      { x: position.x + dx, y: position.y },
      { x: position.x, y: position.y + dy },
    ];
    for (const angle of DETOURS) {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      // Gira o passo e encurta pelo cosseno: desviar nunca é mais rápido que seguir reto.
      candidates.push({ x: position.x + (dx * cos - dy * sin) * cos, y: position.y + (dx * sin + dy * cos) * cos });
    }
    for (const candidate of candidates) {
      if ((candidate.x !== position.x || candidate.y !== position.y) && canStand(candidate)) return candidate;
    }
  }
  return position;
}
