/**
 * Canonical, versioned ruleset definitions (spec 39). Never mutate a published version in place:
 * add a new entry and bump `version`.
 */
export type FeatureMaturity = "stable" | "beta" | "experimental" | "disabled" | "admin-only" | "planned";

/**
 * What a sliding piece does on reaching a junction with no usable queued turn:
 * "stop" waits there for a command; "straight" carries straight on when a straight exit exists
 * (and stops only when it does not).
 */
export type JunctionDefault = "stop" | "straight";

export interface ArcadeRules {
  readonly id: string;
  readonly version: string;
  readonly name: string;
  readonly maturity: FeatureMaturity;
  readonly junctionDefault: JunctionDefault;
  /**
   * Anti-snowball experiments (docs/experiments/2026-12-anti-snowball.md). Omitted = off.
   * fortify: an opposing square owned for at least `afterTicks` takes two passes to steal. The first pass
   *   breaches it; a second pass by the same player flips it; the owner passing through repairs it.
   * shieldTicks: a square cannot be retaken until this many ticks after it was claimed.
   * enemyExtraTicks: extra ticks needed to enter a square the opponent owns.
   */
  readonly fortify?: { readonly afterTicks: number };
  readonly shieldTicks?: number;
  readonly enemyExtraTicks?: number;
  /**
   * Decision-density experiments (docs/experiments/2026-12-decision-density.md). Omitted = off.
   * junctionGraceTicks: a piece that stops at a junction because it has no usable queued turn holds there
   *   for this many ticks without moving. A move given during the hold is taken when it ends; stop withdraws
   *   it but does not end the hold. So any reaction faster than the hold costs the same.
   * turnQueue: how many upcoming junction turns can be queued while sliding (default 1).
   */
  readonly junctionGraceTicks?: number;
  readonly turnQueue?: 1 | 2;
  /** Simulation tick length in milliseconds (spec 7.3). */
  readonly tickMs: number;
  /** Ticks needed to traverse one square (120 ms at 20 ms ticks). */
  readonly traversalTicks: number;
  /**
   * Experimental speed ramp: ticks per square in each plateau (I, II, ...), one entry per plateau, replacing
   * `traversalTicks` once set. Plateaus come from both players' combined traversals, so both pieces always
   * share one speed.
   */
  readonly plateauTraversalTicks?: readonly number[];
  /** Match length in ticks; null = untimed exhibition (spec 8.6). */
  readonly durationTicks: number | null;
  /** Cells one player must hold for sustained dominance (spec 8.4). */
  readonly dominanceCells: number;
  /** Ticks dominance must be held continuously. */
  readonly dominanceTicks: number;
  /** Combined-traversal thresholds for plateaus II..VIII (spec 9). Telemetry only for now. */
  readonly plateauThresholds: readonly number[];
}

/** Recursively freeze a published configuration so it cannot be changed at runtime either. */
function deepFreeze<T>(value: T): T {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    for (const v of Object.values(value)) deepFreeze(v);
    Object.freeze(value);
  }
  return value;
}

export const PLATEAU_NAMES = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"] as const;

/** Single 8x8 panel, one piece each. Used for Milestone 1 (one-panel Arcade) and Valen Micro. */
export const MICRO_RULES_V0_1: ArcadeRules = deepFreeze({
  id: "micro",
  version: "0.1.0",
  name: "Valen Micro (one panel)",
  maturity: "stable",
  junctionDefault: "stop",
  tickMs: 20,
  traversalTicks: 6,
  durationTicks: 6000, // 120 s
  dominanceCells: 58,
  dominanceTicks: 150, // 3 s
  plateauThresholds: [40, 100, 200, 400, 800, 1600, 3200],
});

/**
 * Experiment (docs/experiments/2026-12-junction-rule.md): pieces keep going straight through junctions
 * unless a turn is queued, so a late reaction costs a missed turn rather than lost movement.
 */
export const MICRO_STRAIGHT_RULES_V0_1: ArcadeRules = deepFreeze({
  ...MICRO_RULES_V0_1,
  plateauThresholds: [...MICRO_RULES_V0_1.plateauThresholds],
  id: "micro-straight",
  version: "0.1.0",
  name: "Valen Micro, keep straight at junctions (experimental)",
  maturity: "experimental",
  junctionDefault: "straight",
});

const experimental = (id: string, name: string, extra: Partial<ArcadeRules>, version = "0.1.0"): ArcadeRules =>
  deepFreeze({
    ...MICRO_RULES_V0_1,
    plateauThresholds: [...MICRO_RULES_V0_1.plateauThresholds],
    id,
    version,
    name,
    maturity: "experimental",
    ...extra,
  });

/** Squares owned for 2 s take two passes to steal. */
export const MICRO_FORTIFY_RULES_V0_1 = experimental("micro-fortify", "Fortified squares (experimental)", {
  fortify: { afterTicks: 100 },
});
/** Newly claimed squares cannot be retaken for 1.5 s. */
export const MICRO_SHIELD_RULES_V0_1 = experimental("micro-shield", "Fresh-claim shield (experimental)", {
  shieldTicks: 75,
});
/** Entering an opponent's square takes 160 ms instead of 120 ms. */
export const MICRO_SLOWRAID_RULES_V0_1 = experimental("micro-slowraid", "Slower on enemy ground (experimental)", {
  enemyExtraTicks: 2,
});
/** All three anti-snowball rules together. */
export const MICRO_ANTISNOWBALL_RULES_V0_1 = experimental(
  "micro-antisnowball",
  "All anti-snowball rules (experimental)",
  {
    fortify: { afterTicks: 100 },
    shieldTicks: 75,
    enemyExtraTicks: 2,
  },
);

/** Pieces take 240 ms per square instead of 120 ms, so junctions come half as often. */
export const MICRO_SLOW_RULES_V0_1 = experimental("micro-slow", "Slower pieces (experimental)", {
  traversalTicks: 12,
});
/**
 * A piece stopping at a junction without a usable queued turn holds there 300 ms; a turn given meanwhile is
 * taken when the hold ends. Version 0.2.0: stop no longer ends the hold, and the piece makes no progress on the
 * hold's last tick (0.1.0 was withdrawn; see decision 0009).
 */
export const MICRO_GRACE_RULES_V0_2 = experimental(
  "micro-grace",
  "Junction grace pause (experimental)",
  { junctionGraceTicks: 15 },
  "0.2.0",
);
/** Turns can be queued for the next two junctions. */
export const MICRO_QUEUE2_RULES_V0_1 = experimental("micro-queue2", "Two-junction turn queue (experimental)", {
  turnQueue: 2,
});
/** Grace pause and two-junction queue together (0.2.0: the grace hold fix above). */
export const MICRO_FLOW_RULES_V0_2 = experimental(
  "micro-flow",
  "Grace pause and two-turn queue (experimental)",
  { junctionGraceTicks: 15, turnQueue: 2 },
  "0.2.0",
);

/**
 * Speed sweep (decision 0011): squares take 8, 9 or 10 ticks (160, 180, 200 ms), between the standard 6 ticks
 * (120 ms) and `micro-slow`'s 12 (240 ms).
 */
export const MICRO_PACE160_RULES_V0_1 = experimental("micro-pace160", "Pieces at 160 ms per square (experimental)", {
  traversalTicks: 8,
});
export const MICRO_PACE180_RULES_V0_1 = experimental("micro-pace180", "Pieces at 180 ms per square (experimental)", {
  traversalTicks: 9,
});
export const MICRO_PACE200_RULES_V0_1 = experimental("micro-pace200", "Pieces at 200 ms per square (experimental)", {
  traversalTicks: 10,
});
/**
 * Speed ramp: 240 ms per square in plateaus I and II, then 220, 200, 180 and 160 ms from plateau VI on (with
 * the standard thresholds 40, 100, 200, 400, 800, ... combined traversals). Never reaches the standard 120 ms.
 */
export const MICRO_RAMP_RULES_V0_1 = experimental("micro-ramp", "Pieces speed up by plateau (experimental)", {
  traversalTicks: 12,
  plateauTraversalTicks: [12, 12, 11, 10, 9, 8, 8, 8],
});
/** Slower pieces with turns queued for the next two junctions. */
export const MICRO_SLOWQUEUE_RULES_V0_1 = experimental(
  "micro-slowqueue",
  "Slower pieces and two-turn queue (experimental)",
  { traversalTicks: 12, turnQueue: 2 },
);

/** Every playable ruleset by `id@version`. Look rulesets up with `getRuleset`, which ignores inherited keys. */
export const RULESETS: Readonly<Record<string, ArcadeRules>> = Object.freeze(
  Object.fromEntries(
    [
      MICRO_RULES_V0_1,
      MICRO_STRAIGHT_RULES_V0_1,
      MICRO_FORTIFY_RULES_V0_1,
      MICRO_SHIELD_RULES_V0_1,
      MICRO_SLOWRAID_RULES_V0_1,
      MICRO_ANTISNOWBALL_RULES_V0_1,
      MICRO_SLOW_RULES_V0_1,
      MICRO_GRACE_RULES_V0_2,
      MICRO_QUEUE2_RULES_V0_1,
      MICRO_FLOW_RULES_V0_2,
      MICRO_PACE160_RULES_V0_1,
      MICRO_PACE180_RULES_V0_1,
      MICRO_PACE200_RULES_V0_1,
      MICRO_SLOWQUEUE_RULES_V0_1,
      MICRO_RAMP_RULES_V0_1,
    ].map((r) => [`${r.id}@${r.version}`, r]),
  ),
);

/**
 * Versions that were published and later withdrawn because their behaviour had to change. They cannot be
 * played or replayed; the reason is shown instead.
 */
export const WITHDRAWN_RULESETS: Readonly<Record<string, string>> = Object.freeze({
  "micro-grace@0.1.0": "withdrawn: stop could end the grace hold (decision 0009); use micro-grace@0.2.0",
  "micro-flow@0.1.0": "withdrawn: stop could end the grace hold (decision 0009); use micro-flow@0.2.0",
});

export const rulesKey = (r: ArcadeRules): string => `${r.id}@${r.version}`;

/** The registered ruleset for `id@version`, or undefined (never an inherited object property). */
export function getRuleset(key: string | null | undefined): ArcadeRules | undefined {
  return typeof key === "string" && Object.hasOwn(RULESETS, key) ? RULESETS[key] : undefined;
}

/** Scale the 58/64 dominance ratio to another panel size (spec 8.4). */
export function dominanceCellsFor(totalCells: number): number {
  return Math.ceil((totalCells * 58) / 64);
}

export function plateauIndex(rules: ArcadeRules, combinedTraversals: number): number {
  let i = 0;
  while (i < rules.plateauThresholds.length && combinedTraversals >= (rules.plateauThresholds[i] as number)) i++;
  return i;
}
