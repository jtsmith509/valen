import { type AiProfile, ArcadeAi } from "@valen/ai";
import {
  type ArcadeRules,
  type Board,
  type BoardComplexity,
  type Command,
  createMatch,
  createRng,
  deriveSeed,
  exits,
  type GameEvent,
  generateBoard,
  MICRO_RULES_V0_1,
  plateau,
  stepMatch,
} from "@valen/engine";

/**
 * Designer simulation harness (spec 37.1): batch AI-vs-AI matches with paired seeds and swapped sides.
 */

/**
 * Pieces that made a missed decision in one step's events: stopping at a junction for want of a usable turn.
 * Stops caused by a collision (a "blocked" event for the same piece in the same step) are not missed decisions.
 */
export function missedDecisions(board: Board, events: readonly GameEvent[]): number[] {
  const blocked = new Set(events.filter((e) => e.type === "blocked").map((e) => e.piece));
  return events
    .filter((e) => e.type === "stopped" && !blocked.has(e.piece) && exits(board, e.cell).length >= 3)
    .map((e) => (e as { piece: number }).piece);
}

export interface Competitor {
  readonly id: string;
  readonly profile: AiProfile;
}

export interface GameRecord {
  readonly seed: number;
  /** Which competitor played Blue (start square in the southern half). */
  readonly cyan: "a" | "b";
  /** Result from competitor A's point of view: 1 win, 0.5 draw, 0 loss. */
  readonly scoreA: number;
  /** "dominance" | "time" | "resignation", or "budget" when the harness stopped an unfinished game. */
  readonly reason: string;
  /** True when the game hit the harness budget before the rules ended it (counted as 0.5, reported apart). */
  readonly censored: boolean;
  readonly squaresA: number;
  readonly squaresB: number;
  readonly ticks: number;
  /** Times each competitor's piece stopped at a junction for want of a usable turn (a missed decision deadline). */
  readonly junctionStopsA: number;
  readonly junctionStopsB: number;
  /** Times each competitor filled the second slot of a two-turn queue. */
  readonly secondTurnsA: number;
  readonly secondTurnsB: number;
  /** Territory rules: squares each competitor lost to cuts (supply or trail) and gained by enclosure. */
  readonly cutLossA: number;
  readonly cutLossB: number;
  readonly enclosedA: number;
  readonly enclosedB: number;
  /** Squares held by each competitor at half time (or at the end of a shorter game). */
  readonly halfA: number;
  readonly halfB: number;
  /** Whether the game reached half time (otherwise halfA/halfB are the final counts). */
  readonly reachedHalf: boolean;
  /**
   * Territory rules: which competitor suffered the game's first cut (squares lost to supply or a trail cut), or
   * "both" when both were first cut on the same tick.
   */
  readonly firstCut: "a" | "b" | "both" | null;
  /**
   * Squares each competitor took from the other, opposing passes that only weakened a square (breaches), and
   * passes over its own squares (locks under time-weighted control).
   */
  readonly flow?: { captures: [number, number]; breaches: [number, number]; ownPasses: [number, number] };
  /** Plateau index (0 = I) reached when the game ended. */
  readonly plateau?: number;
  /** Human-limits model (decision 0021): decisions, misclicks and mean extra latency in ticks per decision. */
  readonly loadA?: { decisions: number; misclicks: number; meanExtraTicks: number };
  readonly loadB?: { decisions: number; misclicks: number; meanExtraTicks: number };
}

export interface PlayOptions {
  readonly complexity?: BoardComplexity;
  readonly rules?: ArcadeRules;
  /** Harness safety budget in ticks, independent of the rules (untimed rules could otherwise run forever). */
  readonly maxTicks?: number;
  /** Match time limit in ticks (a match option), or null for untimed; defaults to the ruleset's. */
  readonly durationTicks?: number | null;
}

export const DEFAULT_MAX_TICKS = 60_000; // 20 minutes of game time

export function playGame(
  a: Competitor,
  b: Competitor,
  seed: number,
  aIsCyan: boolean,
  opts: PlayOptions = {},
): GameRecord {
  const rules = opts.rules ?? MICRO_RULES_V0_1;
  const maxTicks = opts.maxTicks ?? DEFAULT_MAX_TICKS;
  const s = createMatch(
    rules,
    generateBoard(seed, { complexity: opts.complexity ?? "advanced" }),
    opts.durationTicks === undefined ? {} : { durationTicks: opts.durationTicks },
  );
  // AI randomness follows the competitor, not the side, so the side-swapped game is a different game
  // (for identical AIs on a symmetric board it is the exact mirror image, which is what fairness demands).
  const seedA = deriveSeed(seed, 11);
  const seedB = deriveSeed(seed, 23);
  const ai0 = new ArcadeAi(0, (aIsCyan ? a : b).profile, aIsCyan ? seedA : seedB);
  const ai1 = new ArcadeAi(1, (aIsCyan ? b : a).profile, aIsCyan ? seedB : seedA);
  const stops = [0, 0];
  const second = [0, 0];
  const cutLoss = [0, 0];
  const enclosed = [0, 0];
  const halfTick = Math.floor((s.durationTicks ?? maxTicks) / 2);
  let half: readonly number[] | null = null;
  let firstCut: "0" | "1" | "both" | null = null;
  const captures = [0, 0];
  const breaches = [0, 0];
  const ownPasses = [0, 0];
  while (!s.result && s.tick < maxTicks) {
    if (s.tick === halfTick) half = [...s.counts];
    const queuedBefore = s.pieces.map((p) => p.queued);
    const cellsBefore = s.pieces.map((p) => p.cell);
    const ownerBefore = s.pieces.map((p) => s.owner[p.cell] as number);
    stepMatch(s, [ai0.think(s), ai1.think(s)] as [Command[], Command[]]);
    for (const piece of missedDecisions(s.board, s.events)) stops[piece] = (stops[piece] as number) + 1;
    s.pieces.forEach((p, i) => {
      if (p.queued !== null && p.queued !== queuedBefore[i]) second[i] = (second[i] as number) + 1;
    });
    s.pieces.forEach((p, i) => {
      if (p.cell !== cellsBefore[i] && ownerBefore[i] !== undefined && s.claimedAt[p.cell] !== s.tick - 1) {
        // Entered a square it already owned (no claim this tick).
        if (s.owner[p.cell] === p.owner) ownPasses[p.owner] = (ownPasses[p.owner] as number) + 1;
      }
    });
    const cutThisTick = new Set<number>();
    for (const e of s.events) {
      if (e.type === "claim" && e.previous === 1 - e.player) captures[e.player] = (captures[e.player] as number) + 1;
      if (e.type === "breach") breaches[e.player] = (breaches[e.player] as number) + 1;
      if (e.type === "cut") {
        cutLoss[e.player] = (cutLoss[e.player] as number) + 1;
        cutThisTick.add(e.player);
      }
      if (e.type === "enclosed") enclosed[e.player] = (enclosed[e.player] as number) + 1;
    }
    // Events within a tick have no chronological order: both sides cut on the first cut tick is "both".
    if (firstCut === null && cutThisTick.size > 0)
      firstCut = cutThisTick.size === 2 ? "both" : cutThisTick.has(0) ? "0" : "1";
  }
  const reachedHalf = half !== null;
  half ??= [...s.counts];
  const aSide = aIsCyan ? 0 : 1;
  const r = s.result;
  const loadOf = (ai: ArcadeAi) =>
    ai.profile.human
      ? {
          decisions: ai.load.decisions,
          misclicks: ai.load.misclicks,
          meanExtraTicks: ai.load.decisions ? ai.load.extraTicks / ai.load.decisions : 0,
        }
      : undefined;
  const loads = [loadOf(ai0), loadOf(ai1)];
  return {
    seed,
    cyan: aIsCyan ? "a" : "b",
    scoreA: !r || r.winner === null ? 0.5 : r.winner === aSide ? 1 : 0,
    reason: r ? r.reason : "budget",
    censored: !r,
    squaresA: s.counts[aSide],
    squaresB: s.counts[1 - aSide] as number,
    ticks: s.tick,
    junctionStopsA: stops[aSide] as number,
    junctionStopsB: stops[1 - aSide] as number,
    secondTurnsA: second[aSide] as number,
    secondTurnsB: second[1 - aSide] as number,
    cutLossA: cutLoss[aSide] as number,
    cutLossB: cutLoss[1 - aSide] as number,
    enclosedA: enclosed[aSide] as number,
    enclosedB: enclosed[1 - aSide] as number,
    halfA: half[aSide] as number,
    halfB: half[1 - aSide] as number,
    reachedHalf,
    firstCut: firstCut === null || firstCut === "both" ? firstCut : Number(firstCut) === aSide ? "a" : "b",
    plateau: plateau(s),
    flow: {
      captures: [captures[aSide] as number, captures[1 - aSide] as number],
      breaches: [breaches[aSide] as number, breaches[1 - aSide] as number],
      ownPasses: [ownPasses[aSide] as number, ownPasses[1 - aSide] as number],
    },
    ...(loads[aSide] ? { loadA: loads[aSide] } : {}),
    ...(loads[1 - aSide] ? { loadB: loads[1 - aSide] } : {}),
  };
}

/** Every seed is played twice with sides swapped, so board and side effects cancel out. */
export function playPairing(a: Competitor, b: Competitor, seeds: readonly number[], opts: PlayOptions = {}) {
  const games: GameRecord[] = [];
  for (const seed of seeds) {
    games.push(playGame(a, b, seed, true, opts));
    games.push(playGame(a, b, seed, false, opts));
  }
  return games;
}

/**
 * Summary of games from competitor A's point of view. Games stopped by the harness budget (censored) are
 * counted in `games` and `censored` but excluded from the score, the win/draw/loss counts and the intervals.
 */
export interface Summary {
  games: number;
  /** Games with a result (games - censored): the base of every rate below. */
  decided: number;
  /** Distinct board seeds: the independent units (each seed's games are correlated). */
  seeds: number;
  scoreRate: number;
  /** 95% interval for the score rate from a bootstrap that resamples whole seeds (see `clusterBootstrap`). */
  ci95: readonly [number, number];
  /** True when every seed went the same way, so `ci95` is the exact one-sided seed-level bound, not a bootstrap. */
  sweep: boolean;
  wins: number;
  draws: number;
  losses: number;
  censored: number;
  /** Score of whoever played Blue, over these games (0.5 = no side advantage in this sample). */
  cyanScore: number;
  meanSquareMargin: number;
  dominanceWins: number;
}

export const BOOTSTRAP_REPLICATES = 2000;

/**
 * Percentile bootstrap over clusters: each cluster is [sum of scores, number of games] for one seed.
 * When every cluster has the same mean (e.g. 400-0 sweeps) the bootstrap collapses to a point, so we
 * fall back to an exact bound on the seed level: if no seed went the other way in n seeds, the 95%
 * one-sided bound on a seed's rate is 1 - 0.05^(1/n) (the "rule of three" ~ 3/n).
 */
export function clusterBootstrap(clusters: readonly (readonly [number, number])[], replicates = BOOTSTRAP_REPLICATES) {
  const n = clusters.length;
  if (n === 0) return [0, 1] as const;
  const means = clusters.map(([s, g]) => s / g);
  const first = means[0] as number;
  if (means.every((m) => m === first) && (first === 0 || first === 1)) {
    const bound = 1 - 0.05 ** (1 / n);
    return first === 0 ? ([0, bound] as const) : ([1 - bound, 1] as const);
  }
  const rng = createRng(0x5eed);
  const stats: number[] = [];
  for (let r = 0; r < replicates; r++) {
    let s = 0;
    let g = 0;
    for (let i = 0; i < n; i++) {
      const c = clusters[rng.int(n)] as readonly [number, number];
      s += c[0];
      g += c[1];
    }
    stats.push(s / g);
  }
  stats.sort((x, y) => x - y);
  return [stats[Math.floor(0.025 * replicates)] as number, stats[Math.ceil(0.975 * replicates) - 1] as number] as const;
}

/** Is this set of clusters a sweep (every seed scored exactly 0 or exactly 1)? */
export function isSweep(clusters: readonly (readonly [number, number])[]): boolean {
  if (clusters.length === 0) return false;
  const first = (clusters[0] as readonly [number, number])[0] / (clusters[0] as readonly [number, number])[1];
  return (first === 0 || first === 1) && clusters.every(([s, g]) => s / g === first);
}

/** [points, games] per seed, over decided games only. */
export function clustersBySeed(games: readonly GameRecord[]): [number, number][] {
  const by = new Map<number, [number, number]>();
  for (const g of games) {
    if (g.censored) continue;
    const c = by.get(g.seed) ?? [0, 0];
    c[0] += g.scoreA;
    c[1] += 1;
    by.set(g.seed, c);
  }
  return [...by.values()];
}

export function summarize(games: readonly GameRecord[]): Summary {
  const done = games.filter((g) => !g.censored);
  const n = done.length;
  const total = done.reduce((t, g) => t + g.scoreA, 0);
  const clusters = clustersBySeed(games);
  return {
    games: games.length,
    decided: n,
    seeds: clusters.length,
    scoreRate: n ? total / n : 0.5,
    ci95: clusterBootstrap(clusters),
    sweep: isSweep(clusters),
    wins: done.filter((g) => g.scoreA === 1).length,
    draws: done.filter((g) => g.scoreA === 0.5).length,
    losses: done.filter((g) => g.scoreA === 0).length,
    censored: games.length - n,
    cyanScore: n ? done.reduce((t, g) => t + (g.cyan === "a" ? g.scoreA : 1 - g.scoreA), 0) / n : 0.5,
    meanSquareMargin: n ? done.reduce((t, g) => t + g.squaresA - g.squaresB, 0) / n : 0,
    dominanceWins: done.filter((g) => g.reason === "dominance").length,
  };
}

/**
 * Paired change in A's score between two conditions played on the same seeds (e.g. one pairing under two
 * rulesets): the mean per-seed difference (second minus first) with a 95% bootstrap interval over seeds.
 */
export function pairedEffect(
  first: readonly GameRecord[],
  second: readonly GameRecord[],
  replicates = BOOTSTRAP_REPLICATES,
): { diff: number; ci95: readonly [number, number]; seeds: number } {
  const perSeed = (games: readonly GameRecord[]) => {
    const m = new Map<number, [number, number]>();
    for (const g of games) {
      if (g.censored) continue;
      const c = m.get(g.seed) ?? [0, 0];
      c[0] += g.scoreA;
      c[1] += 1;
      m.set(g.seed, c);
    }
    return m;
  };
  const a = perSeed(first);
  const b = perSeed(second);
  const diffs: number[] = [];
  for (const [seed, [s, g]] of a) {
    const o = b.get(seed);
    if (o) diffs.push(o[0] / o[1] - s / g);
  }
  const n = diffs.length;
  if (n === 0) return { diff: Number.NaN, ci95: [Number.NaN, Number.NaN], seeds: 0 };
  const mean = diffs.reduce((t, x) => t + x, 0) / n;
  const rng = createRng(0xd1ff);
  const stats: number[] = [];
  for (let r = 0; r < replicates; r++) {
    let t = 0;
    for (let i = 0; i < n; i++) t += diffs[rng.int(n)] as number;
    stats.push(t / n);
  }
  stats.sort((x, y) => x - y);
  return {
    diff: mean,
    ci95: [stats[Math.floor(0.025 * replicates)] as number, stats[Math.ceil(0.975 * replicates) - 1] as number],
    seeds: n,
  };
}

/** "−37.4 pts [−45.0, −30.1]": a paired score change in percentage points. */
export function fmtEffect(e: { diff: number; ci95: readonly [number, number] }): string {
  if (Number.isNaN(e.diff)) return "n/a (no matched seeds)";
  const p = (x: number) => `${x >= 0 ? "+" : "−"}${Math.abs(100 * x).toFixed(1)}`;
  return `${p(e.diff)} pts [${p(e.ci95[0])}, ${p(e.ci95[1])}]`;
}

/**
 * Score-equivalent Elo difference: the rating gap that would produce this expected score between two
 * players. It is a readable transform of a score, not a calibrated rating (a score against a mixed field
 * is not a single opponent). Scores of 0 and 1 are clamped to 0.5% and 99.5%, so the scale saturates at
 * about +/-920.
 */
export function scoreEquivalentElo(p: number): number {
  const q = Math.min(0.995, Math.max(0.005, p));
  return -400 * Math.log10(1 / q - 1);
}

export const pct = (x: number) => `${(100 * x).toFixed(1)}%`;

/**
 * "62.5% [58.1–66.9%]" with the seed-cluster bootstrap interval. For a sweep the interval is the exact one-sided
 * 95% bound on the seed level, marked "≥" or "≤".
 */
export function fmtScore(s: Summary): string {
  if (s.sweep)
    return s.scoreRate >= 0.5 ? `${pct(s.scoreRate)} [≥${pct(s.ci95[0])}]` : `${pct(s.scoreRate)} [≤${pct(s.ci95[1])}]`;
  return `${pct(s.scoreRate)} [${(100 * s.ci95[0]).toFixed(1)}–${pct(s.ci95[1])}]`;
}

/** "134-100-66" wins, draws and losses of decided games, plus censored games when there are any. */
export function fmtWdl(s: Summary): string {
  return `${s.wins}-${s.draws}-${s.losses}${s.censored ? ` (+${s.censored} unfinished)` : ""}`;
}

/** Score-equivalent Elo with the interval carried through the same transform (one-sided for a sweep). */
export function fmtElo(s: Summary): string {
  const e = (x: number) => scoreEquivalentElo(x).toFixed(0);
  if (s.sweep)
    return s.scoreRate >= 0.5 ? `${e(s.scoreRate)} [≥${e(s.ci95[0])}]` : `${e(s.scoreRate)} [≤${e(s.ci95[1])}]`;
  return `${e(s.scoreRate)} [${e(s.ci95[0])}, ${e(s.ci95[1])}]`;
}
export * from "./agent-game.js";
