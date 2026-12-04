import type { Point } from './movement';

export class KeyboardControls {
  private pressed = new Set<string>();
  private listeners = new AbortController();

  constructor(host: HTMLElement, browser: Window = window, page: Document = document) {
    const options = { signal: this.listeners.signal };
    browser.addEventListener('keydown', (event) => {
      if (!host.contains(page.activeElement) || !['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(event.code)) return;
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
    return {
      x: Number(this.pressed.has('KeyD')) - Number(this.pressed.has('KeyA')),
      y: Number(this.pressed.has('KeyS')) - Number(this.pressed.has('KeyW')),
    };
  }

  destroy(): void {
    this.pressed.clear();
    this.listeners.abort();
  }
}
