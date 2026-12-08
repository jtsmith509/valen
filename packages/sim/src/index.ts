import { type AiProfile, ArcadeAi } from "@valen/ai";
import {
  type ArcadeRules,
  type BoardComplexity,
  type Command,
  createMatch,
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
  readonly reason: string;
  readonly squaresA: number;
  readonly squaresB: number;
  readonly ticks: number;
}

export function playGame(
  a: Competitor,
  b: Competitor,
  seed: number,
  aIsCyan: boolean,
  complexity: BoardComplexity = "advanced",
  rules: ArcadeRules = MICRO_RULES_V0_1,
): GameRecord {
  const s = createMatch(rules, generateBoard(seed, { complexity }));
  const cyan = aIsCyan ? a : b;
  const amber = aIsCyan ? b : a;
  // AI randomness depends on the seed and side only, so a pairing is reproducible.
  const ai0 = new ArcadeAi(0, cyan.profile, deriveSeed(seed, 11));
  const ai1 = new ArcadeAi(1, amber.profile, deriveSeed(seed, 23));
  while (!s.result) stepMatch(s, [ai0.think(s), ai1.think(s)] as [Command[], Command[]]);
  const r = s.result;
  const aSide = aIsCyan ? 0 : 1;
  return {
    seed,
    cyan: aIsCyan ? "a" : "b",
    scoreA: r.winner === null ? 0.5 : r.winner === aSide ? 1 : 0,
    reason: r.reason,
    squaresA: r.counts[aSide],
    squaresB: r.counts[1 - aSide] as number,
    ticks: r.tick,
  };
}

/** Every seed is played twice with sides swapped, so board and side effects cancel out. */
export function playPairing(
  a: Competitor,
  b: Competitor,
  seeds: readonly number[],
  complexity?: BoardComplexity,
  rules?: ArcadeRules,
) {
  const games: GameRecord[] = [];
  for (const seed of seeds) {
    games.push(playGame(a, b, seed, true, complexity, rules));
    games.push(playGame(a, b, seed, false, complexity, rules));
  }
  return games;
}

export interface Summary {
  games: number;
  scoreRate: number;
  /** 95% confidence half-width of the score rate (normal approximation). */
  ci95: number;
  wins: number;
  draws: number;
  losses: number;
  meanSquareMargin: number;
  dominanceWins: number;
}

export function summarize(games: readonly GameRecord[]): Summary {
  const n = games.length;
  const total = games.reduce((t, g) => t + g.scoreA, 0);
  const p = total / n;
  const variance = games.reduce((t, g) => t + (g.scoreA - p) ** 2, 0) / Math.max(1, n - 1);
  return {
    games: n,
    scoreRate: p,
    ci95: 1.96 * Math.sqrt(variance / n),
    wins: games.filter((g) => g.scoreA === 1).length,
    draws: games.filter((g) => g.scoreA === 0.5).length,
    losses: games.filter((g) => g.scoreA === 0).length,
    meanSquareMargin: games.reduce((t, g) => t + g.squaresA - g.squaresB, 0) / n,
    dominanceWins: games.filter((g) => g.reason === "dominance").length,
  };
}

/** Elo difference implied by a score rate, clamped for 0% / 100%. */
export function eloFromScore(p: number): number {
  const q = Math.min(0.995, Math.max(0.005, p));
  return -400 * Math.log10(1 / q - 1);
}
