/**
 * Valen's rating math (decision 0033): chess-style Elo with a steeper expected-score curve, so upsets swing harder.
 *
 * The higher-rated player is strongly expected to win. With the curve twice as steep as chess (scale 200 instead of
 * 400), a favourite's expected score is closer to 1, so beating a lower-rated player gains less, losing to one costs
 * more, and the underdog who wins gains more than chess Elo would give for the same rating gap.
 *
 * Pure and deterministic: no clocks, no randomness, no storage.
 */

/** A versioned rating system. Never change a published one; add a new version (like rulesets). */
export interface RatingSystem {
  readonly id: string;
  /** Rating every player starts at. */
  readonly start: number;
  /**
   * Rating gap at which the favourite's expected score is 10:1 (about 0.909). Chess uses 400; smaller is steeper,
   * meaning the favourite is more strongly expected to win and upsets move ratings further.
   */
  readonly scale: number;
  /** Games played before a player is established. */
  readonly provisionalGames: number;
  readonly kProvisional: number;
  readonly kEstablished: number;
  /** K for established players whose peak rating has reached `eliteRating`. */
  readonly kElite: number;
  readonly eliteRating: number;
}

/** Valen rating system 1: the steeper "upsets swing harder" curve, spec K-factors (40 / 20 / 10). */
export const VALEN_ELO_V1: RatingSystem = {
  id: "valen-elo@1",
  start: 1200,
  scale: 200,
  provisionalGames: 30,
  kProvisional: 40,
  kEstablished: 20,
  kElite: 10,
  eliteRating: 2400,
};

/** Standard chess Elo with the same K policy, for comparison in tests and docs. Not used for play. */
export const CHESS_ELO: RatingSystem = { ...VALEN_ELO_V1, id: "chess-elo", scale: 400 };

export const RATING_SYSTEMS: Readonly<Record<string, RatingSystem>> = { [VALEN_ELO_V1.id]: VALEN_ELO_V1 };

/** A game result from one player's side: win 1, draw 0.5, loss 0. */
export type Score = 0 | 0.5 | 1;

/** Expected score of `player` against `opponent`: 1 / (1 + 10^((opponent − player) / scale)). */
export function expectedScore(player: number, opponent: number, system: RatingSystem = VALEN_ELO_V1): number {
  return 1 / (1 + 10 ** ((opponent - player) / system.scale));
}

/** The K-factor for a player with `games` rated games so far and the given peak rating. */
export function kFactor(games: number, peak: number, system: RatingSystem = VALEN_ELO_V1): number {
  if (games < system.provisionalGames) return system.kProvisional;
  return peak >= system.eliteRating ? system.kElite : system.kEstablished;
}

/** Rating change for one game: K × (score − expected). Not rounded; round only for display. */
export function ratingDelta(
  player: number,
  opponent: number,
  score: Score,
  k: number,
  system: RatingSystem = VALEN_ELO_V1,
): number {
  return k * (score - expectedScore(player, opponent, system));
}

/**
 * Performance rating: the rating at which the expected total score against these opponents equals the actual total.
 * Bounded conventions for perfect and zero scores (spec §25): a perfect score counts as half a point short of
 * perfect, and a zero score as half a point, so the result stays finite; the answer is also clamped to within two
 * scales of the weakest and strongest opponent. Returns null for no games.
 */
export function performanceRating(
  games: readonly { readonly opponent: number; readonly score: Score }[],
  system: RatingSystem = VALEN_ELO_V1,
): number | null {
  if (games.length === 0) return null;
  const n = games.length;
  let total = games.reduce((sum, g) => sum + g.score, 0);
  if (total >= n) total = n - 0.5;
  if (total <= 0) total = 0.5;
  const ratings = games.map((g) => g.opponent);
  let lo = Math.min(...ratings) - 2 * system.scale;
  let hi = Math.max(...ratings) + 2 * system.scale;
  const expectedAt = (r: number) => games.reduce((sum, g) => sum + expectedScore(r, g.opponent, system), 0);
  if (expectedAt(lo) >= total) return lo;
  if (expectedAt(hi) <= total) return hi;
  // Expected total rises with rating, so bisect to well under a rating point.
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (expectedAt(mid) < total) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
