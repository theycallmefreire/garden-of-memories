// Extensão explícita: os testes carregam este módulo direto no Node.
import type { Point } from './movement.ts';

export interface Interactable {
  id: string;
  /** Posição dos pés, em unidades do mundo. */
  position: Point;
  /** Porte do desenho (1 = médio): cachorro grande tem área de clique maior e corpo mais alto. */
  size?: number;
}

export interface InteractionConfig {
  /** Distância máxima entre o visitante e o cachorro para poder interagir. */
  radius: number;
  /** Raio, em volta do corpo do cachorro, que conta como clique/toque nele. */
  hitRadius: number;
  /** Quanto o centro do corpo fica acima dos pés (o desenho é mais alto que a base). */
  bodyOffsetY: number;
}

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** O cachorro mais perto do visitante, se estiver ao alcance; senão, `null`. */
export function nearestWithin<T extends Interactable>(items: readonly T[], visitor: Point, radius: number): T | null {
  let best: T | null = null;
  let bestDistance = radius;
  for (const item of items) {
    const d = distance(item.position, visitor);
    if (d <= bestDistance) {
      best = item;
      bestDistance = d;
    }
  }
  return best;
}

/**
 * O cachorro sob o ponto clicado/tocado, entre os que estão ao alcance do visitante.
 * Se o toque pegar dois, vale o mais perto do dedo. Fora do alcance, não abre nada.
 */
export function hitTest<T extends Interactable>(items: readonly T[], point: Point, visitor: Point, config: InteractionConfig): T | null {
  let best: T | null = null;
  let bestScore = 1;
  for (const item of items) {
    if (distance(item.position, visitor) > config.radius) continue;
    const size = item.size ?? 1;
    const body = { x: item.position.x, y: item.position.y - config.bodyOffsetY * size };
    // Distância relativa ao tamanho de cada um: o toque vai para quem ele "pega" mais no centro.
    const score = distance(body, point) / (config.hitRadius * size);
    if (score <= bestScore) {
      best = item;
      bestScore = score;
    }
  }
  return best;
}
