import type { Point } from './movement';

/** WASD é o controle confirmado; as setas são alternativa de acessibilidade. */
const KEYS: Record<string, keyof typeof AXES> = {
  KeyW: 'up', ArrowUp: 'up',
  KeyS: 'down', ArrowDown: 'down',
  KeyA: 'left', ArrowLeft: 'left',
  KeyD: 'right', ArrowRight: 'right',
};
const AXES = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };

export class KeyboardControls {
  private pressed = new Set<string>();
  private listeners = new AbortController();

  constructor(host: HTMLElement, browser: Window = window, page: Document = document) {
    const options = { signal: this.listeners.signal };
    browser.addEventListener('keydown', (event) => {
      if (!host.contains(page.activeElement) || !(event.code in KEYS)) return;
      if (event.ctrlKey || event.altKey || event.metaKey) return;
      event.preventDefault();
      this.pressed.add(event.code);
    }, options);
    browser.addEventListener('keyup', (event) => this.pressed.delete(event.code), options);
    browser.addEventListener('blur', () => this.pressed.clear(), options);
    page.addEventListener('visibilitychange', () => this.pressed.clear(), options);
    host.addEventListener('focusout', () => this.pressed.clear(), options);
    host.addEventListener('pointerdown', () => host.focus({ preventScroll: true }), options);
  }

  direction(): Point {
    const held = new Set([...this.pressed].map((code) => KEYS[code]));
    let x = 0;
    let y = 0;
    for (const axis of held) {
      x += AXES[axis].x;
      y += AXES[axis].y;
    }
    return { x, y };
  }

  /** Solta todas as teclas (ex.: ao abrir uma lembrança), para nada ficar preso ao voltar. */
  reset(): void {
    this.pressed.clear();
  }

  destroy(): void {
    this.pressed.clear();
    this.listeners.abort();
  }
}
