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
  type Piece,
  type PlayerId,
  pieceOf,
  type Rng,
  slidePath,
  squareStatus,
} from "@valen/engine";

/**
 * Arcade/Micro opponent AI (spec 17.1). It only ever issues the same normalized commands a human
 * can, under the same movement timing. Difficulty varies through reaction time, planning horizon and
 * consistency, never through rule exceptions.
 */
export interface AiProfile {
  readonly id: string;
  readonly label: string;
  /**
   * Decision latency in ticks: the time from a decision becoming visible (the next junction coming
   * into view while sliding, or the piece stopping) until the AI's command lands. It applies the same
   * way whether the piece is moving or stopped, and the plan is made from what was visible at the start.
   */
  readonly reactionTicks: number;
  /** Extra latency of 0..reactionJitterTicks ticks per decision, drawn from the AI's seeded RNG. */
  readonly reactionJitterTicks?: number;
  /** How many slide segments ahead it plans. */
  readonly horizon: number;
  /** Chance of choosing a random legal route instead of the planned one. */
  readonly blunderRate: number;
  /** Whether it starts deciding the next junction while still sliding toward it (as a skilled human would). */
  readonly buffersTurns: boolean;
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
    enemyWeight: 1,
  },
  {
    id: "novice",
    label: "Novice",
    reactionTicks: 14,
    horizon: 2,
    blunderRate: 0.2,
    buffersTurns: false,
    enemyWeight: 1.2,
  },
  {
    id: "intermediate",
    label: "Intermediate",
    reactionTicks: 8,
    horizon: 2,
    blunderRate: 0.08,
    buffersTurns: true,
    enemyWeight: 1.3,
  },
  {
    id: "advanced",
    label: "Advanced",
    reactionTicks: 4,
    horizon: 3,
    blunderRate: 0.03,
    buffersTurns: true,
    enemyWeight: 1.4,
  },
  { id: "expert", label: "Expert", reactionTicks: 2, horizon: 4, blunderRate: 0, buffersTurns: true, enemyWeight: 1.5 },
];

export const DEFAULT_AI_PROFILE_ID = "intermediate";

/** The profile id actually used for `id`: unknown ids resolve to the default, so callers can show the truth. */
export function resolveAiProfileId(id: string | null | undefined): string {
  return AI_PROFILES.some((p) => p.id === id) ? (id as string) : DEFAULT_AI_PROFILE_ID;
}

export function aiProfile(id: string): AiProfile {
  return AI_PROFILES.find((p) => p.id === resolveAiProfileId(id)) as AiProfile;
}

interface Plan {
  dir: Direction;
  value: number;
}

/** One decision in progress: where it applies, what was chosen at onset, and when it may land. */
interface Decision {
  site: number;
  dir: Direction | null;
  fireTick: number;
  fired: boolean;
}

export class ArcadeAi {
  private readonly rng: Rng;
  private decision: Decision | null = null;
  /** Under a two-turn queue: the decision for the junction after the current one. */
  private next: Decision | null = null;
  /** After a collision, avoid repeating the same blocked move for a while (prevents head-on livelocks). */
  private avoid: { cell: number; dir: Direction; untilTick: number } | null = null;
  /** Ticks from now until a plan being evaluated can start moving from its site. */
  private leadTicks = 0;

  constructor(
    readonly player: PlayerId,
    readonly profile: AiProfile,
    seed: number,
  ) {
    this.rng = createRng(seed);
  }

  /** Commands to issue for the coming tick. Never mutates `s`. */
  think(s: ArcadeState): Command[] {
    if (s.result) return [];
    const piece = pieceOf(s, this.player);
    for (const e of s.events) {
      if (e.type === "blocked" && e.piece === piece.id) {
        const dir = directionBetween(s.board, e.cell, e.target);
        if (dir !== null) this.avoid = { cell: e.cell, dir, untilTick: s.tick + 40 + this.rng.int(40) };
        this.decision = null; // the situation changed: perceive it afresh
        this.next = null;
      }
    }

    // Where is the next decision, and which way will the piece arrive there?
    let site: number;
    let arriving: Direction | null = null;
    let travelTicks = 0; // roughly how long until the piece is at the decision site
    if (piece.heading === null) {
      site = piece.cell;
      this.next = null;
      // A fired move that did not take (blocked or ignored) needs a fresh decision; one waiting out a
      // junction grace hold has taken and will land when the hold ends.
      const holding = piece.grace > 0 && piece.buffered !== null;
      if (this.decision?.site === site && this.decision.fired && !holding) this.decision = null;
    } else {
      if (!this.profile.buffersTurns) {
        this.decision = null;
        this.next = null;
        return [];
      }
      // The next junction (or dead end) ahead, following corridors and forced corners.
      const path = slidePath(s.board, piece.cell, piece.heading);
      const end = path[path.length - 1];
      if (end === undefined) return [];
      site = end;
      travelTicks = path.length * s.rules.traversalTicks - piece.progress;
      const prev = path.length >= 2 ? (path[path.length - 2] as number) : piece.cell;
      arriving = directionBetween(s.board, prev, end);
    }

    // The decision for the junction after next (two-turn queue) becomes the current one on arrival.
    if (this.next && this.next.site === site && this.decision?.site !== site) {
      this.decision = this.next;
      this.next = null;
    }
    // A new decision starts when its site first becomes the one in front of us. It is planned from what
    // is visible now and lands after the decision latency, even if the piece rounds corners meanwhile.
    if (this.decision === null || this.decision.site !== site) {
      this.decision = this.decide(s, site, arriving, travelTicks);
      this.next = null;
    }
    const d = this.decision;
    if (d.dir === null) return [];

    if (piece.heading === null) {
      if (d.fired || s.tick < d.fireTick) return [];
      d.fired = true;
      return exits(s.board, piece.cell).includes(d.dir) ? [{ type: "move", dir: d.dir }] : [];
    }
    if (!d.fired) {
      // While sliding, a turn opposite the current heading would reverse on the spot, so it waits until
      // the piece stops at the site.
      if (s.tick < d.fireTick || d.dir === opposite(piece.heading)) return [];
      d.fired = true;
      return piece.buffered === d.dir ? [] : [{ type: "move", dir: d.dir }];
    }
    return this.queueSecondTurn(s, piece, d, travelTicks);
  }

  /** Under a two-turn queue, plan and queue the turn for the junction after the current site. */
  private queueSecondTurn(s: ArcadeState, piece: Piece, d: Decision, travelTicks: number): Command[] {
    if ((s.rules.turnQueue ?? 1) < 2 || d.dir === null || piece.heading === null || piece.buffered !== d.dir) return [];
    const path = slidePath(s.board, d.site, d.dir);
    const site2 = path[path.length - 1];
    if (site2 === undefined) return [];
    if (this.next === null || this.next.site !== site2) {
      const prev = path.length >= 2 ? (path[path.length - 2] as number) : d.site;
      const travel = travelTicks + path.length * s.rules.traversalTicks;
      this.next = this.decide(s, site2, directionBetween(s.board, prev, site2), travel);
    }
    const n = this.next;
    if (n.fired || n.dir === null || s.tick < n.fireTick || n.dir === opposite(piece.heading)) return [];
    n.fired = true;
    return piece.queued === n.dir ? [] : [{ type: "move", dir: n.dir }];
  }

  private decide(s: ArcadeState, site: number, arriving: Direction | null, travelTicks: number): Decision {
    const jitter = this.profile.reactionJitterTicks ?? 0;
    const latency = this.profile.reactionTicks + (jitter > 0 ? this.rng.int(jitter + 1) : 0);
    // Time-dependent square values (shield expiry) are judged at when the piece can actually get there:
    // after the decision lands, and not before it reaches the site.
    this.leadTicks = Math.max(latency, travelTicks);
    const plan = this.choose(s, site, arriving);
    return { site, dir: plan?.dir ?? null, fireTick: s.tick + latency, fired: false };
  }

  private choose(s: ArcadeState, from: number, arriving: Direction | null): Plan | null {
    // Options in an order relative to this player's orientation, so random draws map onto mirrored
    // directions in a mirrored position (no orientation-dependent tie-breaking).
    const all = exits(s.board, from).sort((x, y) => this.orient(x) - this.orient(y));
    let options = all.filter((d) => arriving === null || d !== opposite(arriving));
    if (options.length === 0) options = all; // dead end: the only way on is back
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

  /** Direction rank as seen from this player's side of the panel. */
  private orient(d: Direction): number {
    const r = this.player === 0 ? d : opposite(d);
    return r === 1 ? 0 : r === 2 ? 1 : r === 4 ? 2 : 3;
  }

  /**
   * Value of entering a square, given the active rules. `etaTicks` is roughly when the piece would arrive,
   * so a shield that will have expired by then is ignored. Fortified squares need two passes, so count half.
   */
  private squareValue(s: ArcadeState, c: number, etaTicks: number): number {
    const st = squareStatus(s, this.player, c);
    const w = this.profile.enemyWeight;
    switch (st) {
      case "neutral":
        return 1;
      case "own":
        return 0;
      case "breached-by-enemy":
        return 0.5;
      case "enemy":
      case "breached-by-me":
        return w;
      case "fortified":
        return w * 0.5;
      case "shielded": {
        const age = s.tick + etaTicks - (s.claimedAt[c] as number);
        return age >= (s.rules.shieldTicks ?? 0) ? w : 0;
      }
    }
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
    let extraTime = 0;
    const T = s.rules.traversalTicks;
    for (const [k, c] of path.entries()) {
      const o = s.owner[c] as number;
      if (o !== NEUTRAL && o !== this.player) extraTime += (s.rules.enemyExtraTicks ?? 0) / T;
      if (claimed.has(c)) continue;
      const v = this.squareValue(s, c, this.leadTicks + (timeSoFar + k + 1) * T);
      if (v <= 0) continue;
      gain += v;
      claimed.add(c);
      added.push(c);
    }
    const time = timeSoFar + path.length + extraTime + 1;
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
