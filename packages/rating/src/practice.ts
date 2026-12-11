/**
 * Practice ratings against the AI ladder (decision 0033).
 *
 * The spec keeps AI games out of human competitive ratings, so games against the computer go in a pool of their own,
 * "arcade-practice", and any title earned there is shown as a practice title. Each AI level has a fixed rating that
 * never moves; only the player's rating changes.
 */

/** The practice pool for one-panel Arcade against the AI ladder. */
export const PRACTICE_POOL = "arcade-practice";

/**
 * Fixed ratings for the AI levels, from the measured ladder (docs/experiments/2026-12-opponent-ladder.md): each
 * level's win share against the level below, turned into a rating gap with the valen-elo@1 curve
 * (gap = 200 × log10(p / (1 − p))), anchored so Club sits at the 1200 starting rating, then rounded.
 * Re-measure and add a new table (not edit this one) if the AI changes.
 */
export const AI_LEVEL_RATINGS: Readonly<Record<string, number>> = {
  beginner: 600,
  novice: 850,
  improver: 1000,
  club: 1200,
  intermediate: 1450,
  advanced: 1650,
  expert: 1800,
};

/** Measured win share of each level against the one below it (same source). */
export const LADDER_WIN_SHARES: readonly { readonly level: string; readonly below: string; readonly share: number }[] =
  [
    { level: "novice", below: "beginner", share: 0.95 },
    { level: "improver", below: "novice", share: 0.86 },
    { level: "club", below: "improver", share: 0.89 },
    { level: "intermediate", below: "club", share: 0.95 },
    { level: "advanced", below: "intermediate", share: 0.9 },
    { level: "expert", below: "advanced", share: 0.83 },
  ];
