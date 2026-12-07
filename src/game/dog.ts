// Extensão explícita: os testes carregam este módulo direto no Node, que não adivinha `.ts`.
import { moveVisitor, type Point } from './movement.ts';
import type { Walkable } from './terrain';

/** `running`: indo para uma mania; `eating`: fazendo a mania no lugar (comer, esfregar, sentar). */
export type DogState = 'resting' | 'wandering' | 'following' | 'running' | 'eating';

/**
 * Mania com lugar: de tempos em tempos o cachorro larga o que está fazendo, vai até um lugar
 * e fica lá um pouco. Cada cachorro pode ter várias (ou nenhuma): a melancia da Bibi, a rede e
 * a cadeira do Sadan.
 */
export interface DogTreat {
  /** O que fica no lugar, para a cena desenhar (ex.: "melancia", "rede", "cadeira"). */
  name: string;
  /** O que o cachorro faz lá: comer, se esfregar ou sentar. Padrão: comer. */
  action?: 'eat' | 'rub' | 'sit' | string;
  /** `always`: o objeto fica sempre no jardim (rede, cadeira); `during`: só aparece na hora (melancia). */
  show?: 'always' | 'during' | string;
  x: number;
  y: number;
  /** De quanto em quanto tempo acontece (faixa sorteada, ms). */
  everyMs: readonly number[];
  /** Velocidade da corrida até lá. */
  speed: number;
  /** Quanto tempo fica lá (faixa sorteada, ms). */
  stayMs: readonly number[];
}

export interface DogBehavior {
  /** Velocidade passeando, em unidades do mundo por segundo. */
  speed: number;
  /** Velocidade acompanhando o visitante (um trote); sem ela, usa `speed`. */
  followSpeed?: number;
  footRadius: number;
  /** Faixa [mínimo, máximo] em milissegundos; a duração real é sorteada a cada vez. */
  restMs: readonly number[];
  wanderMs: readonly number[];
  /** Raio, a partir do ponto onde nasceu, de onde o cachorro escolhe para onde passear. */
  wanderRadius: number;
  /** Distância do visitante a partir da qual o cachorro passa a acompanhar. */
  approachRadius: number;
  /** Distância a partir da qual o cachorro desiste de acompanhar e volta a descansar. */
  loseInterestRadius: number;
  /** Distância que o cachorro tenta manter do visitante enquanto acompanha. */
  followDistance: number;
  /** Quanto tempo acompanha antes de cansar (faixa sorteada, ms). */
  followMs: readonly number[];
  /** Depois de parar de acompanhar, quanto tempo ignora o visitante (faixa sorteada, ms). */
  cooldownMs: readonly number[];
  /** Manias com lugar; cada uma tem seu próprio relógio. Ausente para quem não tem. */
  treats?: readonly DogTreat[];
  /** Chance (0 a 1) de, ao deitar para descansar, rolar de barriga pra cima primeiro. */
  rollChance?: number;
  /** Quanto tempo rola no chão (faixa sorteada, ms). */
  rollMs?: readonly number[];
}

export interface DogConfig {
  id: string;
  /** Nome mostrado no aviso e no painel de lembrança. */
  name?: string;
  spawn: Point;
  behavior: DogBehavior;
}

const STUCK_MS = 1200;
const ARRIVED = 6;

function between([min, max]: readonly number[], random: () => number): number {
  return min + (max - min) * random();
}

/**
 * Cachorro autônomo. Alterna descanso e passeio por pontos caminháveis perto de onde nasceu,
 * decidido em intervalos (nunca recalcula a cada quadro). Se o visitante chega perto, passa a
 * acompanhar mantendo distância por um tempo; quando cansa ou o visitante se afasta, volta ao ciclo de
 * descanso/passeio e fica um tempo sem dar atenção, para não grudar de novo na mesma hora.
 * Usa a mesma área caminhável do visitante — desliza em troncos e bordas do mesmo jeito.
 */
export class Dog {
  readonly id: string;
  position: Point;
  state: DogState = 'resting';

  private readonly spawn: Point;
  private readonly behavior: DogBehavior;
  private readonly walkable: Walkable;
  private readonly random: () => number;
  private timer: number;
  private destination: Point;
  private stuckMs = 0;
  private lastPosition: Point;
  /** Tempo restante de acompanhamento. */
  private followLeftMs = 0;
  /** Tempo restante ignorando o visitante. */
  private ignoreMs = 0;
  /** Tempo até cada mania acontecer de novo. */
  private treatInMs: number[] = [];
  /** Mania em andamento (índice em `behavior.treats`), ou -1. */
  private treatIndex = -1;
  /** Tempo restante rolando no chão (parte do descanso). */
  private rollLeftMs = 0;

  constructor(config: DogConfig, walkable: Walkable, random: () => number = Math.random) {
    this.id = config.id;
    this.behavior = config.behavior;
    this.walkable = walkable;
    this.random = random;
    this.spawn = { ...config.spawn };
    this.position = { ...config.spawn };
    this.lastPosition = { ...this.position };
    this.destination = { ...this.position };
    this.timer = between(this.behavior.restMs, this.random);
    this.treatInMs = (this.behavior.treats ?? []).map((treat) => between(treat.everyMs, this.random));
  }

  /** Uma mania está acontecendo (indo até lá ou já lá). */
  get onTreat(): boolean {
    return this.state === 'running' || this.state === 'eating';
  }

  /** A mania em andamento, ou `null`. */
  get activeTreat(): DogTreat | null {
    return this.onTreat ? (this.behavior.treats?.[this.treatIndex] ?? null) : null;
  }

  /** Está rolando no chão de barriga pra cima (começo de um descanso). */
  get rolling(): boolean {
    return this.state === 'resting' && this.rollLeftMs > 0;
  }

  /** Avança a simulação um quadro. `visitor` é a posição atual de quem está visitando o jardim. */
  update(deltaMs: number, visitor: Point): Point {
    const distanceToVisitor = Math.hypot(this.position.x - visitor.x, this.position.y - visitor.y);

    this.ignoreMs = Math.max(0, this.ignoreMs - deltaMs);

    const treats = this.behavior.treats ?? [];
    if (treats.length > 0) {
      if (!this.onTreat) {
        for (let i = 0; i < treats.length; i++) {
          this.treatInMs[i] -= deltaMs;
          // A mania vence tudo, até acompanhar o visitante. Uma por vez.
          if (this.treatInMs[i] <= 0 && !this.onTreat) {
            this.state = 'running';
            this.treatIndex = i;
            this.stuckMs = 0;
          }
        }
      }
      const treat = treats[this.treatIndex];
      if (this.state === 'eating') {
        this.timer -= deltaMs;
        if (this.timer <= 0) this.endTreat();
        return this.position;
      }
      if (this.state === 'running' && treat) {
        const spot = { x: treat.x, y: treat.y };
        if (Math.hypot(spot.x - this.position.x, spot.y - this.position.y) < ARRIVED) {
          this.state = 'eating';
          this.timer = between(treat.stayMs, this.random);
          return this.position;
        }
        this.moveToward(spot, deltaMs);
        this.trackStuck(spot, deltaMs);
        return this.position;
      }
    }

    if (this.state !== 'following' && this.ignoreMs === 0 && distanceToVisitor <= this.behavior.approachRadius) {
      this.state = 'following';
      this.followLeftMs = between(this.behavior.followMs, this.random);
    } else if (this.state === 'following') {
      this.followLeftMs -= deltaMs;
      if (this.followLeftMs <= 0 || distanceToVisitor > this.behavior.loseInterestRadius) this.stopFollowing();
    }

    if (this.state === 'resting') {
      this.timer -= deltaMs;
      this.rollLeftMs = Math.max(0, this.rollLeftMs - deltaMs);
      if (this.timer <= 0) this.startWandering();
      return this.position;
    }

    const target = this.state === 'following' ? this.followTarget(visitor) : this.destination;
    if (this.state === 'wandering') {
      this.timer -= deltaMs;
      if (this.timer <= 0) {
        this.startResting();
        return this.position;
      }
    }

    this.moveToward(target, deltaMs);
    this.trackStuck(target, deltaMs);
    return this.position;
  }

  private endTreat(): void {
    const treat = this.behavior.treats?.[this.treatIndex];
    if (treat) this.treatInMs[this.treatIndex] = between(treat.everyMs, this.random);
    this.treatIndex = -1;
    this.startResting();
  }

  private stopFollowing(): void {
    this.startResting();
    this.ignoreMs = between(this.behavior.cooldownMs, this.random);
  }

  private startResting(): void {
    this.state = 'resting';
    this.timer = between(this.behavior.restMs, this.random);
    const { rollChance = 0, rollMs } = this.behavior;
    this.rollLeftMs = rollMs && this.random() < rollChance ? Math.min(between(rollMs, this.random), this.timer) : 0;
  }

  private startWandering(): void {
    this.state = 'wandering';
    this.destination = this.pickDestination();
    this.timer = between(this.behavior.wanderMs, this.random);
  }

  private moveToward(target: Point, deltaMs: number): void {
    const dx = target.x - this.position.x;
    const dy = target.y - this.position.y;
    const distance = Math.hypot(dx, dy);
    if (this.state === 'wandering' && distance < ARRIVED) {
      this.startResting();
      return;
    }
    if (distance < 1.5) return; // já está no lugar: fica parado em vez de tremer
    // Intensidade menor que 1 no último passo: chega exatamente no alvo, sem passar do ponto.
    const treat = this.behavior.treats?.[this.treatIndex];
    const speed =
      this.state === 'running' && treat
        ? treat.speed
        : this.state === 'following'
          ? (this.behavior.followSpeed ?? this.behavior.speed)
          : this.behavior.speed;
    const stepLength = (speed * deltaMs) / 1000;
    const intensity = Math.min(1, distance / Math.max(stepLength, 1e-6));
    const direction = { x: (dx / distance) * intensity, y: (dy / distance) * intensity };
    this.position = moveVisitor(this.position, direction, speed, deltaMs, this.walkable.canStand, this.walkable.pushOut);
  }

  /** Se travou tentando chegar a algum lugar (um obstáculo no caminho), escolhe outro destino em vez de insistir parado. */
  private trackStuck(target: Point, deltaMs: number): void {
    const moved = Math.hypot(this.position.x - this.lastPosition.x, this.position.y - this.lastPosition.y);
    const stillFar = Math.hypot(target.x - this.position.x, target.y - this.position.y) > ARRIVED;
    this.stuckMs = moved < 0.5 && stillFar ? this.stuckMs + deltaMs : 0;
    this.lastPosition = { ...this.position };
    if (this.stuckMs <= STUCK_MS) return;
    this.stuckMs = 0;
    if (this.state === 'wandering') this.destination = this.pickDestination();
    // Não consegue chegar no chamado: desiste desta vez, sem teletransportar.
    if (this.state === 'running') this.endTreat();
    // Em acompanhamento não há o que trocar: o alvo já é o visitante; só continua tentando.
  }

  /** Fica à distância configurada do visitante, como numa coleira solta — sem encostar nele. */
  private followTarget(visitor: Point): Point {
    const dx = this.position.x - visitor.x;
    const dy = this.position.y - visitor.y;
    const distance = Math.hypot(dx, dy) || 1;
    const scale = this.behavior.followDistance / distance;
    return { x: visitor.x + dx * scale, y: visitor.y + dy * scale };
  }

  private pickDestination(): Point {
    for (let tries = 0; tries < 20; tries++) {
      const angle = this.random() * Math.PI * 2;
      const radius = this.random() * this.behavior.wanderRadius;
      const candidate = { x: this.spawn.x + Math.cos(angle) * radius, y: this.spawn.y + Math.sin(angle) * radius };
      if (this.walkable.canStand(candidate)) return candidate;
    }
    return { ...this.spawn }; // o ponto onde nasceu é garantidamente caminhável
  }
}
