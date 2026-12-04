export interface Point { x: number; y: number }
export interface Bounds { left: number; right: number; top: number; bottom: number }

export function movePlayer(position: Point, direction: Point, speed: number, deltaMs: number, bounds: Bounds): Point {
  const length = Math.hypot(direction.x, direction.y);
  const distance = speed * Math.max(0, deltaMs) / 1000;
  const scale = length > 0 ? distance / length : 0;
  return {
    x: Math.min(bounds.right, Math.max(bounds.left, position.x + direction.x * scale)),
    y: Math.min(bounds.bottom, Math.max(bounds.top, position.y + direction.y * scale)),
  };
}
