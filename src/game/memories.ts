export type MemoryType = 'text' | 'photo' | 'video';

export interface Memory {
  id: string;
  /** Cachorro dono da lembrança. Use `dogIds` quando ela for de mais de um. */
  dogId?: string;
  /** Lembrança compartilhada: aparece para cada um desses cachorros (ex.: Sadan e Meg na mesma foto). */
  dogIds?: readonly string[];
  type: MemoryType | string;
  /** Marca conteúdo provisório; o painel avisa que é teste. */
  test?: boolean;
  title?: string;
  /** Texto da lembrança (ou legenda da foto). Parágrafos separados por linha em branco. Nunca é HTML. */
  text?: string;
  /** Foto: caminho relativo à página (ex.: `lembrancas/bibi/foto.jpg`). */
  src?: string;
  /** Foto: descrição para quem não enxerga a imagem. Obrigatória. */
  alt?: string;
  width?: number;
  height?: number;
}

/** Todos os cachorros de uma lembrança (um só, ou vários se for compartilhada). */
export function dogsOf(memory: Memory): string[] {
  return [...(memory.dogIds ?? []), ...(memory.dogId ? [memory.dogId] : [])];
}

/** Onde o histórico é guardado. É o `localStorage` do navegador, ou nada se ele não estiver disponível. */
export interface HistoryStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const KEY = 'jardim-de-memorias:lembrancas-vistas';

/**
 * Escolhe qual lembrança mostrar e lembra o que já foi visto.
 *
 * - Só lembranças do próprio cachorro, incluindo as compartilhadas com ele (nunca de outro).
 * - Lembrança compartilhada vista com um cachorro conta como vista para todos.
 * - Primeiro as ainda não vistas; quando todas foram vistas, recomeça a rodada daquele cachorro.
 * - Nunca repete a mesma em seguida, se houver outra.
 * - Guarda no navegador quando dá; se não der (aba anônima, bloqueio), funciona só durante a visita.
 */
export class MemoryHistory {
  private seen = new Set<string>();
  private last: Record<string, string> = {};
  private store: HistoryStore | null;

  constructor(store: HistoryStore | null) {
    this.store = store;
    try {
      const saved = JSON.parse(store?.getItem(KEY) ?? 'null') as { seen?: unknown; last?: unknown } | null;
      if (Array.isArray(saved?.seen)) this.seen = new Set(saved.seen.filter((id): id is string => typeof id === 'string'));
      if (saved?.last && typeof saved.last === 'object') this.last = { ...(saved.last as Record<string, string>) };
    } catch {
      // histórico corrompido ou inacessível: começa do zero
    }
  }

  choose(memories: readonly Memory[], dogId: string, random: () => number = Math.random): Memory | null {
    const own = memories.filter((memory) => dogsOf(memory).includes(dogId));
    if (own.length === 0) return null;
    let pool = own.filter((memory) => !this.seen.has(memory.id));
    if (pool.length === 0) {
      for (const memory of own) this.seen.delete(memory.id);
      pool = own;
    }
    if (pool.length > 1) pool = pool.filter((memory) => memory.id !== this.last[dogId]);
    const pick = pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
    this.seen.add(pick.id);
    this.last[dogId] = pick.id;
    this.save();
    return pick;
  }

  private save(): void {
    try {
      this.store?.setItem(KEY, JSON.stringify({ seen: [...this.seen], last: this.last }));
    } catch {
      // sem espaço ou bloqueado: segue sem guardar
    }
  }
}

/** O `localStorage` do navegador, ou `null` se ele estiver bloqueado (acessar pode dar erro). */
export function browserStore(): HistoryStore | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

/** Divide o texto em parágrafos (linha em branco entre eles), ignorando espaços sobrando. */
export function paragraphs(text: string | undefined): string[] {
  return (text ?? '')
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}
