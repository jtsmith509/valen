import { type AiProfile, ArcadeAi } from "@valen/ai";
import {
  type ArcadeRules,
  type BoardComplexity,
  type Command,
  createMatch,
  createRng,
  deriveSeed,
  generateBoard,
  MICRO_RULES_V0_1,
  stepMatch,
} from "@valen/engine";

/**
 * Designer simulation harness (spec 37.1): batch AI-vs-AI matches with paired seeds and swapped sides.
 */

export interface Competitor {
  readonly id: string;
  readonly profile: AiProfile;
}

export interface GameRecord {
  readonly seed: number;
  /** Which competitor played Cyan (start square in the southern half). */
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
}

export interface PlayOptions {
  readonly complexity?: BoardComplexity;
  readonly rules?: ArcadeRules;
  /** Harness safety budget in ticks, independent of the rules (untimed rules could otherwise run forever). */
  readonly maxTicks?: number;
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
  const s = createMatch(rules, generateBoard(seed, { complexity: opts.complexity ?? "advanced" }));
  // AI randomness follows the competitor, not the side, so the side-swapped game is a different game
  // (for identical AIs on a symmetric board it is the exact mirror image, which is what fairness demands).
  const seedA = deriveSeed(seed, 11);
  const seedB = deriveSeed(seed, 23);
  const ai0 = new ArcadeAi(0, (aIsCyan ? a : b).profile, aIsCyan ? seedA : seedB);
  const ai1 = new ArcadeAi(1, (aIsCyan ? b : a).profile, aIsCyan ? seedB : seedA);
  while (!s.result && s.tick < maxTicks) stepMatch(s, [ai0.think(s), ai1.think(s)] as [Command[], Command[]]);
  const aSide = aIsCyan ? 0 : 1;
  const r = s.result;
  return {
    seed,
    cyan: aIsCyan ? "a" : "b",
    scoreA: !r || r.winner === null ? 0.5 : r.winner === aSide ? 1 : 0,
    reason: r ? r.reason : "budget",
    censored: !r,
    squaresA: s.counts[aSide],
    squaresB: s.counts[1 - aSide] as number,
    ticks: s.tick,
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

export interface Summary {
  games: number;
  /** Distinct board seeds: the independent units (each seed's games are correlated). */
  seeds: number;
  scoreRate: number;
  /** 95% interval for the score rate from a bootstrap that resamples whole seeds (see `clusterBootstrap`). */
  ci95: readonly [number, number];
  wins: number;
  draws: number;
  losses: number;
  censored: number;
  /** Score of whoever played Cyan, over these games (0.5 = no side advantage in this sample). */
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

export function clustersBySeed(games: readonly GameRecord[]): [number, number][] {
  const by = new Map<number, [number, number]>();
  for (const g of games) {
    const c = by.get(g.seed) ?? [0, 0];
    c[0] += g.scoreA;
    c[1] += 1;
    by.set(g.seed, c);
  }
  return [...by.values()];
}

export function summarize(games: readonly GameRecord[]): Summary {
  const n = games.length;
  const total = games.reduce((t, g) => t + g.scoreA, 0);
  const clusters = clustersBySeed(games);
  return {
    games: n,
    seeds: clusters.length,
    scoreRate: total / n,
    ci95: clusterBootstrap(clusters),
    wins: games.filter((g) => g.scoreA === 1).length,
    draws: games.filter((g) => g.scoreA === 0.5).length,
    losses: games.filter((g) => g.scoreA === 0).length,
    censored: games.filter((g) => g.censored).length,
    cyanScore: games.reduce((t, g) => t + (g.cyan === "a" ? g.scoreA : 1 - g.scoreA), 0) / n,
    meanSquareMargin: games.reduce((t, g) => t + g.squaresA - g.squaresB, 0) / n,
    dominanceWins: games.filter((g) => g.reason === "dominance").length,
  };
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

/** "62.5% [58.1–66.9%]" with the seed-cluster bootstrap interval. */
export function fmtScore(s: Summary): string {
  return `${pct(s.scoreRate)} [${(100 * s.ci95[0]).toFixed(1)}–${pct(s.ci95[1])}]`;
}

/** Score-equivalent Elo with the interval carried through the same transform. */
export function fmtElo(s: Summary): string {
  const e = (x: number) => scoreEquivalentElo(x).toFixed(0);
  return `${e(s.scoreRate)} [${e(s.ci95[0])}, ${e(s.ci95[1])}]`;
}
