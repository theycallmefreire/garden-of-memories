import { paragraphs, type Memory } from '../game/memories';


export interface MemoryView {
  dogName: string;
  memory: Memory | null;
}

/**
 * Painel de lembrança: um `<dialog>` modal do navegador. Ele já prende o foco dentro dele,
 * fecha com Esc e deixa o resto da página inerte. O conteúdo entra sempre como texto
 * (`textContent`), nunca como HTML.
 */
export class MemoryPanel {
  private dialog: HTMLDialogElement;
  private dog: HTMLElement;
  private title: HTMLElement;
  private body: HTMLElement;
  private testNote: HTMLElement;
  private listeners = new AbortController();

  constructor(dialog: HTMLDialogElement, onClose: () => void) {
    this.dialog = dialog;
    const find = (selector: string) => {
      const element = dialog.querySelector<HTMLElement>(selector);
      if (!element) throw new Error(`Painel de lembrança sem ${selector}.`);
      return element;
    };
    this.dog = find('.memory-dog');
    this.title = find('.memory-title');
    this.body = find('.memory-body');
    this.testNote = find('.memory-test');
    const options = { signal: this.listeners.signal };
    find('.memory-close').addEventListener('click', () => this.close(), options);
    // Tocar fora do cartão (no fundo escurecido) também fecha.
    dialog.addEventListener('click', (event) => { if (event.target === dialog) this.close(); }, options);
    dialog.addEventListener('close', onClose, options);
  }

  get isOpen(): boolean {
    return this.dialog.open;
  }

  open(view: MemoryView): void {
    if (this.dialog.open) return; // cliques repetidos não abrem um segundo painel
    const { dogName, memory } = view;
    this.dog.textContent = dogName;
    this.title.textContent = memory?.title ?? (memory ? 'Uma lembrança' : 'Ainda sem lembranças');
    const texts = memory ? paragraphs(memory.text) : [`As lembranças de ${dogName} ainda vão chegar.`];
    const photo = memory?.type === 'photo' && memory.src ? [this.photo(memory)] : [];
    this.body.replaceChildren(...photo, ...texts.map((text) => this.paragraph(text)));
    this.testNote.hidden = !memory?.test;
    this.dialog.showModal();
    this.body.scrollTop = 0;
  }

  private paragraph(text: string): HTMLParagraphElement {
    const p = document.createElement('p');
    p.textContent = text;
    return p;
  }

  /** Foto com descrição (alt). Se não carregar, explica e oferece tentar de novo; a visita segue normal. */
  private photo(memory: Memory): HTMLElement {
    const figure = document.createElement('figure');
    figure.className = 'memory-photo';
    const img = document.createElement('img');
    img.alt = memory.alt ?? '';
    img.decoding = 'async';
    if (memory.width && memory.height) {
      img.width = memory.width;
      img.height = memory.height;
    }
    const failed = document.createElement('div');
    failed.className = 'memory-photo-failed';
    failed.hidden = true;
    const message = this.paragraph('Não foi possível carregar esta foto.');
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = 'Tentar de novo';
    let attempt = 0;
    retry.addEventListener('click', () => {
      failed.hidden = true;
      img.hidden = false;
      attempt++;
      img.src = `${memory.src}?tentativa=${attempt}`;
    });
    failed.append(message, retry);
    img.addEventListener('error', () => {
      img.hidden = true;
      failed.hidden = false;
    });
    img.src = memory.src ?? '';
    figure.append(img, failed);
    return figure;
  }

  close(): void {
    if (this.dialog.open) this.dialog.close();
  }

  destroy(): void {
    this.close();
    this.listeners.abort();
  }
}
