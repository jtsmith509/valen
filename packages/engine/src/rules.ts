/**
 * Canonical, versioned ruleset definitions (spec 39). Never mutate a published version in place:
 * add a new entry and bump `version`.
 */
export interface ArcadeRules {
  readonly id: string;
  readonly version: string;
  readonly name: string;
  /** Simulation tick length in milliseconds (spec 7.3). */
  readonly tickMs: number;
  /** Ticks needed to traverse one square (120 ms at 20 ms ticks). */
  readonly traversalTicks: number;
  /** Match length in ticks; null = untimed exhibition (spec 8.6). */
  readonly durationTicks: number | null;
  /** Cells one player must hold for sustained dominance (spec 8.4). */
  readonly dominanceCells: number;
  /** Ticks dominance must be held continuously. */
  readonly dominanceTicks: number;
  /** Combined-traversal thresholds for plateaus II..VIII (spec 9). Telemetry only for now. */
  readonly plateauThresholds: readonly number[];
}

export const PLATEAU_NAMES = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"] as const;

/** Single 8x8 panel, one piece each. Used for Milestone 1 (one-panel Arcade) and Valen Micro. */
export const MICRO_RULES_V0_1: ArcadeRules = {
  id: "micro",
  version: "0.1.0",
  name: "Valen Micro (one panel)",
  tickMs: 20,
  traversalTicks: 6,
  durationTicks: 6000, // 120 s
  dominanceCells: 58,
  dominanceTicks: 150, // 3 s
  plateauThresholds: [40, 100, 200, 400, 800, 1600, 3200],
};

export const RULESETS: Readonly<Record<string, ArcadeRules>> = {
  [`${MICRO_RULES_V0_1.id}@${MICRO_RULES_V0_1.version}`]: MICRO_RULES_V0_1,
};

/** Scale the 58/64 dominance ratio to another panel size (spec 8.4). */
export function dominanceCellsFor(totalCells: number): number {
  return Math.ceil((totalCells * 58) / 64);
}

export function plateauIndex(rules: ArcadeRules, combinedTraversals: number): number {
  let i = 0;
  while (i < rules.plateauThresholds.length && combinedTraversals >= (rules.plateauThresholds[i] as number)) i++;
  return i;
}
