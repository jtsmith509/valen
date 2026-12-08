import {
  type ArcadeState,
  type Board,
  type Command,
  createRng,
  type Direction,
  directionBetween,
  exits,
  NEUTRAL,
  opposite,
  type PlayerId,
  pieceOf,
  type Rng,
  slidePath,
} from "@valen/engine";

/**
 * Arcade/Micro opponent AI (spec 17.1). It only ever issues the same normalized commands a human
 * can, under the same movement timing. Difficulty varies through reaction time, planning horizon and
 * consistency, never through rule exceptions.
 */
export interface AiProfile {
  readonly id: string;
  readonly label: string;
  /** Ticks the AI waits before acting once its piece has stopped. */
  readonly reactionTicks: number;
  /** How many slide segments ahead it plans. */
  readonly horizon: number;
  /** Chance of choosing a random legal route instead of the planned one. */
  readonly blunderRate: number;
  /** Whether it pre-buffers turns while still sliding (as a skilled human would). */
  readonly buffersTurns: boolean;
  /** Delay between starting a slide and its queued turn landing (reaction time for anticipation). */
  readonly anticipationTicks: number;
  /** Value of reclaiming an enemy square relative to a neutral one. */
  readonly enemyWeight: number;
}

export const AI_PROFILES: readonly AiProfile[] = [
  {
    id: "beginner",
    label: "Beginner",
    reactionTicks: 22,
    horizon: 1,
    blunderRate: 0.35,
    buffersTurns: false,
    anticipationTicks: 0,
    enemyWeight: 1,
  },
  {
    id: "novice",
    label: "Novice",
    reactionTicks: 14,
    horizon: 2,
    blunderRate: 0.2,
    buffersTurns: false,
    anticipationTicks: 0,
    enemyWeight: 1.2,
  },
  {
    id: "intermediate",
    label: "Intermediate",
    reactionTicks: 8,
    horizon: 2,
    blunderRate: 0.08,
    buffersTurns: true,
    anticipationTicks: 0,
    enemyWeight: 1.3,
  },
  {
    id: "advanced",
    label: "Advanced",
    reactionTicks: 4,
    horizon: 3,
    blunderRate: 0.03,
    buffersTurns: true,
    anticipationTicks: 0,
    enemyWeight: 1.4,
  },
  {
    id: "expert",
    label: "Expert",
    reactionTicks: 2,
    horizon: 4,
    blunderRate: 0,
    buffersTurns: true,
    anticipationTicks: 0,
    enemyWeight: 1.5,
  },
];

export function aiProfile(id: string): AiProfile {
  return AI_PROFILES.find((p) => p.id === id) ?? (AI_PROFILES[2] as AiProfile);
}

interface Plan {
  dir: Direction;
  value: number;
}

export class ArcadeAi {
  private readonly rng: Rng;
  private waited = 0;
  private plannedKey: string | null = null;
  /** A turn decided in advance, issued once the reaction delay has elapsed. */
  private pending: { key: string; dir: Direction; fireTick: number } | null = null;
  /** After a collision, avoid repeating the same blocked move for a while (prevents head-on livelocks). */
  private avoid: { cell: number; dir: Direction; untilTick: number } | null = null;

  constructor(
    readonly player: PlayerId,
    readonly profile: AiProfile,
    seed: number,
  ) {
    this.rng = createRng(seed);
  }

  /** Commands to issue for the coming tick. */
  think(s: ArcadeState): Command[] {
    if (s.result) return [];
    const piece = pieceOf(s, this.player);
    for (const e of s.events) {
      if (e.type === "blocked" && e.piece === piece.id) {
        const dir = directionBetween(s.board, e.cell, e.target);
        if (dir !== null) this.avoid = { cell: e.cell, dir, untilTick: s.tick + 40 + this.rng.int(40) };
      }
    }

    if (piece.heading === null) {
      this.plannedKey = null;
      this.pending = null;
      if (this.waited < this.profile.reactionTicks) {
        this.waited++;
        return [];
      }
      this.waited = 0;
      const plan = this.choose(s, piece.cell, null);
      return plan ? [{ type: "move", dir: plan.dir }] : [];
    }

    this.waited = 0;
    if (!this.profile.buffersTurns) return [];
    // Look ahead to the next junction on the current slide and decide the turn in advance.
    const path = slidePath(s.board, piece.cell, piece.heading);
    const end = path[path.length - 1];
    if (end === undefined) return [];
    const key = `${end}:${piece.heading}`;

    // A queued decision only lands after the reaction delay, and only if it is still relevant.
    if (this.pending) {
      const p = this.pending;
      if (p.key !== key) this.pending = null;
      else if (s.tick >= p.fireTick) {
        this.pending = null;
        if (p.dir === opposite(piece.heading)) return []; // would reverse immediately
        return piece.buffered === p.dir ? [] : [{ type: "move", dir: p.dir }];
      } else return [];
    }
    if (piece.buffered !== null || key === this.plannedKey) return [];
    this.plannedKey = key;
    const prev = path.length >= 2 ? (path[path.length - 2] as number) : piece.cell;
    const arriving = directionBetween(s.board, prev, end);
    if (arriving === null || exits(s.board, end).length < 3) return []; // nothing to decide there
    const plan = this.choose(s, end, arriving);
    // A command opposite to the current heading would reverse immediately, so leave that turn
    // until the piece stops at the junction.
    if (!plan || plan.dir === opposite(arriving) || plan.dir === opposite(piece.heading)) return [];
    if (this.profile.anticipationTicks <= 0) return [{ type: "move", dir: plan.dir }];
    this.pending = { key, dir: plan.dir, fireTick: s.tick + this.profile.anticipationTicks };
    return [];
  }

  private choose(s: ArcadeState, from: number, arriving: Direction | null): Plan | null {
    let options = exits(s.board, from).filter((d) => arriving === null || d !== opposite(arriving));
    const avoid = this.avoid;
    if (avoid && avoid.cell === from && s.tick < avoid.untilTick && options.length > 1) {
      options = options.filter((d) => d !== avoid.dir);
    }
    if (options.length === 0) return null;
    if (this.rng.next() < this.profile.blunderRate)
      return { dir: options[this.rng.int(options.length)] as Direction, value: 0 };

    const opponentCell = pieceOf(s, (1 - this.player) as PlayerId).cell;
    const targetDist = distanceToUnowned(s, this.player);
    let best: Plan | null = null;
    for (const d of options) {
      const v = this.evaluate(s, from, d, this.profile.horizon, new Set<number>(), opponentCell, targetDist, 0, 0);
      // Tiny deterministic jitter breaks ties without systematic bias.
      const value = v + this.rng.next() * 1e-6;
      if (!best || value > best.value) best = { dir: d, value };
    }
    return best;
  }

  /** Best achievable claim rate (value per square travelled) along slide sequences. */
  private evaluate(
    s: ArcadeState,
    from: number,
    d: Direction,
    depth: number,
    claimed: Set<number>,
    opponentCell: number,
    targetDist: number[],
    gainSoFar: number,
    timeSoFar: number,
  ): number {
    let path = slidePath(s.board, from, d);
    const blockedAt = path.indexOf(opponentCell);
    if (blockedAt >= 0) path = path.slice(0, blockedAt);
    if (path.length === 0) return gainSoFar / (timeSoFar + 2) - 0.05; // would bump straight into something

    let gain = gainSoFar;
    const added: number[] = [];
    for (const c of path) {
      if (claimed.has(c)) continue;
      const o = s.owner[c] as number;
      if (o === this.player) continue;
      gain += o === NEUTRAL ? 1 : this.profile.enemyWeight;
      claimed.add(c);
      added.push(c);
    }
    const time = timeSoFar + path.length + 1;
    const end = path[path.length - 1] as number;
    // When nothing is left to claim nearby, steer toward the closest unclaimed territory.
    let best = (gain + 0.5 / (1 + (targetDist[end] ?? 64))) / time;
    if (depth > 1 && blockedAt < 0) {
      const prev = path.length >= 2 ? (path[path.length - 2] as number) : from;
      const arriving = directionBetween(s.board, prev, end);
      for (const nd of exits(s.board, end)) {
        if (arriving !== null && nd === opposite(arriving)) continue;
        best = Math.max(best, this.evaluate(s, end, nd, depth - 1, claimed, opponentCell, targetDist, gain, time));
      }
    }
    for (const c of added) claimed.delete(c);
    return best;
  }
}

/** Multi-source BFS distance from every cell to the nearest square this player does not own. */
function distanceToUnowned(s: ArcadeState, player: PlayerId): number[] {
  const b: Board = s.board;
  const dist = new Array<number>(s.owner.length).fill(-1);
  const queue: number[] = [];
  s.owner.forEach((o, c) => {
    if (o !== player) {
      dist[c] = 0;
      queue.push(c);
    }
  });
  for (let qi = 0; qi < queue.length; qi++) {
    const c = queue[qi] as number;
    for (const d of exits(b, c)) {
      const w = b.width;
      const n = d === 1 ? c - w : d === 4 ? c + w : d === 2 ? c + 1 : c - 1;
      if (dist[n] === -1) {
        dist[n] = (dist[c] as number) + 1;
        queue.push(n);
      }
    }
  }
  return dist.map((x) => (x < 0 ? 64 : x));
}
