import type { Point } from './movement';

export interface Circle { x: number; y: number; radius: number }

/** Suaviza um contorno fechado (algoritmo de Chaikin). O mesmo resultado serve para desenhar e para colidir. */
export function smoothOutline(points: readonly (readonly number[])[], iterations = 3): Point[] {
  let current: Point[] = points.map(([x, y]) => ({ x, y }));
  for (let step = 0; step < iterations; step++) {
    const next: Point[] = [];
    for (let i = 0; i < current.length; i++) {
      const a = current[i];
      const b = current[(i + 1) % current.length];
      next.push({ x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25 });
      next.push({ x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75 });
    }
    current = next;
  }
  return current;
}

export function insideOutline(point: Point, outline: readonly Point[]): boolean {
  let inside = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const a = outline[i];
    const b = outline[j];
    if ((a.y > point.y) !== (b.y > point.y) && point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

export function distanceToOutline(point: Point, outline: readonly Point[]): number {
  let best = Infinity;
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i];
    const b = outline[(i + 1) % outline.length];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((point.x - a.x) * dx + (point.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(point.x - (a.x + t * dx), point.y - (a.y + t * dy)));
  }
  return best;
}

export function nearestOnOutline(point: Point, outline: readonly Point[]): Point {
  let best = { x: point.x, y: point.y };
  let bestDistance = Infinity;
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i];
    const b = outline[(i + 1) % outline.length];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((point.x - a.x) * dx + (point.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
    const candidate = { x: a.x + t * dx, y: a.y + t * dy };
    const distance = Math.hypot(point.x - candidate.x, point.y - candidate.y);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = candidate;
    }
  }
  return best;
}

export interface Walkable {
  /** O corpo (base circular dos pés) cabe aqui: dentro da ilha, longe da borda e sem encostar em obstáculos. */
  canStand(point: Point): boolean;
  /** Empurra um ponto para o lugar livre mais próximo; é o que faz o visitante deslizar em volta de troncos e curvas. */
  pushOut(point: Point): Point;
}

/** Área caminhável do jardim. Será reutilizada pelos cachorros. */
export function createWalkable(outline: readonly Point[], edgeMargin: number, footRadius: number, blockers: readonly Circle[]): Walkable {
  const slack = 0.01;
  return {
    canStand: (point) =>
      insideOutline(point, outline) &&
      distanceToOutline(point, outline) >= edgeMargin &&
      blockers.every((blocker) => Math.hypot(point.x - blocker.x, point.y - blocker.y) >= blocker.radius + footRadius),
    pushOut: (point) => {
      let p = { ...point };
      for (let pass = 0; pass < 3; pass++) {
        for (const blocker of blockers) {
          const dx = p.x - blocker.x;
          const dy = p.y - blocker.y;
          const distance = Math.hypot(dx, dy);
          const needed = blocker.radius + footRadius + slack;
          if (distance < needed && distance > 1e-9) p = { x: blocker.x + (dx / distance) * needed, y: blocker.y + (dy / distance) * needed };
        }
        const edge = nearestOnOutline(p, outline);
        const distance = Math.hypot(p.x - edge.x, p.y - edge.y);
        const inside = insideOutline(p, outline);
        if ((!inside || distance < edgeMargin) && distance > 1e-9) {
          const sign = inside ? 1 : -1;
          const needed = edgeMargin + slack;
          p = { x: edge.x + ((p.x - edge.x) / distance) * sign * needed, y: edge.y + ((p.y - edge.y) / distance) * sign * needed };
        }
      }
      return p;
    },
  };
}
