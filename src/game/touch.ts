import type { Point } from './movement';

/** Raio máximo do manche, em pixels CSS (independe da densidade de pixels da tela). */
const MAX_RADIUS = 56;

/**
 * Controle por toque: um manche virtual que aparece exatamente onde o polegar encosta,
 * desde que seja na metade de baixo da tela (a de cima fica livre para tocar em cachorros,
 * fase 4). A direção é proporcional à distância do dedo até o ponto onde ele tocou, até o
 * raio máximo — por isso dá para andar devagar, chegando perto de algo com cuidado.
 */
export class TouchControls {
  private host: HTMLElement;
  private base: HTMLElement;
  private knob: HTMLElement;
  private origin: Point | null = null;
  private pointerId: number | null = null;
  private current: Point = { x: 0, y: 0 };
  private listeners = new AbortController();

  constructor(host: HTMLElement, browser: Window = window, page: Document = document) {
    this.host = host;
    this.base = page.createElement('div');
    this.base.className = 'joystick-base';
    this.knob = page.createElement('div');
    this.knob.className = 'joystick-knob';
    this.base.appendChild(this.knob);
    host.appendChild(this.base);

    const options = { signal: this.listeners.signal };
    host.addEventListener('pointerdown', (event) => this.start(event), options);
    host.addEventListener('pointermove', (event) => this.move(event), options);
    host.addEventListener('pointerup', (event) => this.end(event), options);
    host.addEventListener('pointercancel', (event) => this.end(event), options);
    browser.addEventListener('blur', () => this.reset(), options);
    browser.addEventListener('resize', () => this.reset(), options);
    browser.addEventListener('orientationchange', () => this.reset(), options);
    page.addEventListener('visibilitychange', () => this.reset(), options);
  }

  private start(event: PointerEvent): void {
    // Mouse/caneta continuam só focando o jardim (ver KeyboardControls); o manche é só para dedo.
    if (event.pointerType !== 'touch' || this.pointerId !== null) return;
    const bounds = this.host.getBoundingClientRect();
    const originY = event.clientY - bounds.top;
    if (originY < bounds.height / 2) return;
    // Capturar o dedo garante receber o movimento mesmo se ele sair do jardim. Se o navegador
    // recusar (o dedo já saiu da tela, por exemplo), o manche funciona do mesmo jeito.
    try {
      this.host.setPointerCapture?.(event.pointerId);
    } catch {
      // segue sem captura
    }
    this.pointerId = event.pointerId;
    this.origin = { x: event.clientX - bounds.left, y: originY };
    this.base.style.left = `${this.origin.x}px`;
    this.base.style.top = `${this.origin.y}px`;
    this.base.classList.add('active');
    this.applyKnob(0, 0);
  }

  private move(event: PointerEvent): void {
    if (event.pointerId !== this.pointerId || !this.origin) return;
    const bounds = this.host.getBoundingClientRect();
    const dx = event.clientX - bounds.left - this.origin.x;
    const dy = event.clientY - bounds.top - this.origin.y;
    const distance = Math.hypot(dx, dy) || 1;
    const clamped = Math.min(distance, MAX_RADIUS);
    const kx = (dx / distance) * clamped;
    const ky = (dy / distance) * clamped;
    this.applyKnob(kx, ky);
    this.current = { x: kx / MAX_RADIUS, y: ky / MAX_RADIUS };
  }

  private end(event: PointerEvent): void {
    if (event.pointerId !== this.pointerId) return;
    this.reset();
  }

  private applyKnob(kx: number, ky: number): void {
    this.knob.style.transform = `translate(calc(-50% + ${kx}px), calc(-50% + ${ky}px))`;
  }

  /** Solta o manche (ex.: ao abrir uma lembrança). */
  reset(): void {
    this.pointerId = null;
    this.origin = null;
    this.current = { x: 0, y: 0 };
    this.base.classList.remove('active');
  }

  direction(): Point {
    return { ...this.current };
  }

  destroy(): void {
    this.reset();
    this.listeners.abort();
    this.base.remove();
  }
}
