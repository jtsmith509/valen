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

/**
 * Territory-weakness experiments (docs/experiments/2026-12-territory-weakness.md, decision 0012): rules that make
 * aggressive expansion open weaknesses the opponent can exploit.
 * supply: a player's squares count only while a path of their own squares links them to their home square
 *   (`anchor` "home+piece": or to their piece). Cut-off squares turn neutral after `delayTicks` unless relinked.
 *   Home squares cannot be taken by the opponent.
 * trail: squares claimed away from your banked territory are provisional until your piece returns to a banked
 *   square of yours. If the opponent's piece enters your provisional trail first, the whole trail is lost:
 *   to neutral, back to the previous owner ("revert"), or to the cutter.
 * enclosure: a group of at most `maxCells` connected squares that a player has walled off with their own squares
 *   (no opposing piece inside) becomes theirs. Neutral squares only, unless `takesEnemy`.
 */
export type TerritoryRule =
  | { readonly kind: "supply"; readonly anchor: "home" | "home+piece"; readonly delayTicks: number }
  | { readonly kind: "trail"; readonly lost: "neutral" | "revert" | "cutter" }
  | { readonly kind: "enclosure"; readonly maxCells: number; readonly takesEnemy: boolean };

/**
 * Time-weighted control (decision 0026, experimental). Each owned square has a strength, in passes. Claiming a square
 * gives it strength 1. Passing your own square again adds 1 (up to `cap`): a lock. An opposing pass removes 1, and
 * takes the square when that leaves nothing (strength 0), so a square of strength 2 takes two passes. Strength drifts
 * toward a rest level over time, so early control loses its value: a lock fades down at `fadePerSecond`, and damage
 * from an opposing pass heals at the same rate (or at `holdPerSecond` under hold). Rest is 1 normally.
 * - hold: rest is `holdCap`, reached at `holdPerSecond`: holding a square builds its strength by itself.
 * - presence: your piece adds `presencePerSecond` (up to `cap`) to your squares within `presenceRadius` path steps.
 * Only passes change owners. Passes needed to take a square = ceil(strength) (see `controlPassesToTake`).
 */
export interface ControlRule {
  readonly cap: number;
  readonly fadePerSecond: number;
  readonly holdPerSecond?: number;
  readonly holdCap?: number;
  readonly presencePerSecond?: number;
  readonly presenceRadius?: number;
}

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
  /** Territory-weakness experiment (see `TerritoryRule`). Omitted = off. */
  readonly territory?: TerritoryRule;
  readonly shieldTicks?: number;
  readonly enemyExtraTicks?: number;
  /**
   * Guard zone (decision 0014, experimental): an opponent entering one of your squares within this many path
   * steps of your piece does not take it. Judged from where the pieces stood before the tick's moves.
   */
  readonly guardRadius?: number;
  /** Guard zone only while the piece is stopped (guarding is a choice that costs movement). */
  readonly guardWhileStopped?: boolean;
  /**
   * Scoring (default "count": squares held at the end). "held": the time result goes to the player with more
   * square-ticks over the whole match (every tick adds each player's square count), so holding squares longer
   * counts, and a raid that is soon taken back is worth little. Dominance is unchanged.
   */
  readonly scoring?: "count" | "held";
  /** Time-weighted control (see `ControlRule`). Omitted = off: the last piece to pass a square owns it. */
  readonly control?: ControlRule;
  /**
   * Decision-density experiments (docs/experiments/2026-12-decision-density.md). Omitted = off.
   * junctionGraceTicks: a piece that stops at a junction because it has no usable queued turn holds there
   *   for this many ticks without moving. A move given during the hold is taken when it ends; stop withdraws
   *   it but does not end the hold. So any reaction faster than the hold costs the same.
   * turnQueue: how many upcoming junction turns can be queued while sliding (default 1). With 3 or 4 the player
   *   chains turns: each move adds the turn for the next junction after the last one given; once full, a move
   *   replaces the last turn.
   */
  readonly junctionGraceTicks?: number;
  readonly turnQueue?: 1 | 2 | 3 | 4;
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
  /**
   * Timed plateaus (decision 0022): when set, plateaus come from the match clock instead of combined traversals.
   * A timed match has `count` plateaus, each an equal share of its time limit (plateau i from tick
   * floor(i * limit / count)); an untimed match climbs one plateau every `untimedTicks`, up to the last.
   * `plateauTraversalTicks` then needs `count` entries and `plateauThresholds` is unused.
   */
  readonly timedPlateaus?: { readonly count: number; readonly untimedTicks: number };
  /** Match length in ticks; null = untimed exhibition (spec 8.6). */
  readonly durationTicks: number | null;
  /** Cells one player must hold for sustained dominance (spec 8.4). */
  readonly dominanceCells: number;
  /** Ticks dominance must be held continuously. */
  readonly dominanceTicks: number;
  /** Combined-traversal thresholds for plateaus II..VIII (spec 9). Telemetry only for now. */
  readonly plateauThresholds: readonly number[];
  /**
   * Multi-panel Arcade (decision 0024): the number of panels, side by side, with one piece per player on each.
   * Commands name the piece by its slot (its panel). Omitted = 1 (one panel, one piece each).
   */
  readonly panels?: number;
}

/** Recursively freeze a published configuration so it cannot be changed at runtime either. */
function deepFreeze<T>(value: T): T {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    for (const v of Object.values(value)) deepFreeze(v);
    Object.freeze(value);
  }
  return value;
}

export const PLATEAU_NAMES = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"] as const;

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
/**
 * Faster ramp (Josh, 2026-12-09: "moves need to come faster … like Tetris … past a certain plateau, full speed"):
 * 200 ms per square in plateau I, 20 ms faster each plateau, full speed (the standard 120 ms) from plateau V
 * (400 combined traversals) on. Also with the two-turn queue.
 */
export const MICRO_RUSH_RULES_V0_1 = experimental("micro-rush", "Fast speed ramp to full speed (experimental)", {
  traversalTicks: 10,
  plateauTraversalTicks: [10, 9, 8, 7, 6, 6, 6, 6],
});
export const MICRO_RUSHQUEUE_RULES_V0_1 = experimental(
  "micro-rushqueue",
  "Fast speed ramp to full speed with two-turn queue (experimental)",
  { traversalTicks: 10, plateauTraversalTicks: [10, 9, 8, 7, 6, 6, 6, 6], turnQueue: 2 },
);
/**
 * Tetris-style ramp (Josh, 2026-12-09: "still a little slow … progressively faster"): pieces speed up at every
 * plateau and keep going past the standard 120 ms: 180, 160, 140, 120, 100, 80, 60, 60 ms per square, with closer
 * plateau thresholds so a new level comes every 10–15 s, and the two-turn queue.
 */
export const MICRO_BLITZ_RULES_V0_1 = experimental(
  "micro-blitz",
  "Speeds up all game, past full speed (experimental)",
  {
    traversalTicks: 9,
    plateauThresholds: [40, 100, 180, 300, 450, 650, 900],
    plateauTraversalTicks: [9, 8, 7, 6, 5, 4, 3, 3],
    turnQueue: 2,
  },
);
/**
 * Slow start, speeding up to the standard speed (Josh, 2026-12-09: "start with slower pieces and have the pieces
 * speed up to standard as the plateau gets higher"; the speed experience is the same in every game). 240, 220,
 * 180, 140 ms per square in plateaus I to IV, then the standard 120 ms from plateau V (400 combined traversals,
 * about 40-50 s into a game). Standard rules otherwise. The web app's default against every opponent
 * (decision 0014).
 */
export const MICRO_RAMP_RULES_V0_2 = experimental(
  "micro-ramp",
  "Valen Micro, slow start speeding up to standard",
  { traversalTicks: 12, plateauTraversalTicks: [12, 11, 9, 7, 6, 6, 6, 6], maturity: "stable" },
  "0.2.0",
);
/**
 * Ten timed plateaus (Josh, 2026-12-09: "in a time limit game, there are ten plateaus, and they represent 10% of
 * the game … the speed difference between the plateaus needs to be more noticeable and dramatic"). Each plateau
 * is a tenth of the match's time limit (6 s in a one-minute game); untimed matches climb one every 6 min, as
 * if they ran the 60-minute maximum (Josh). Pieces
 * get about 15% faster each plateau: 300, 260, 220, 180, 160, 140, 120, 100, 80, 60 ms per square. Standard
 * rules otherwise. The web app's default (decision 0022).
 */
export const MICRO_RAMP_RULES_V0_3 = experimental(
  "micro-ramp",
  "Valen Micro, ten timed plateaus",
  {
    traversalTicks: 15,
    plateauTraversalTicks: [15, 13, 11, 9, 8, 7, 6, 5, 4, 3],
    timedPlateaus: { count: 10, untimedTicks: 18000 },
    maturity: "stable",
  },
  "0.3.0",
);
/**
 * The ten timed plateaus of micro-ramp@0.3.0 with fortified squares (decision 0021): held ground takes two passes
 * to capture, which lets repairing and marking pay against a stronger attacker. Josh tried it and made it the web
 * app's default (2026-12-09).
 */
export const MICRO_RAMP_FORTIFY_RULES_V0_1 = experimental(
  "micro-ramp-fortify",
  "Valen Micro, ten timed plateaus with fortified squares",
  {
    traversalTicks: 15,
    plateauTraversalTicks: [15, 13, 11, 9, 8, 7, 6, 5, 4, 3],
    timedPlateaus: { count: 10, untimedTicks: 18000 },
    fortify: { afterTicks: 100 },
    maturity: "stable",
  },
);
/**
 * Time-weighted control (Josh, 2026-12-10: "control of a square is based not only on did you pass it most recently,
 * but a time-weighted control score … you could spend a bunch of time locking down certain squares securely, or do
 * quick passes … a decay function where early control loses its value over time"). Decision 0026. All three use the
 * default speed curve (micro-ramp@0.3.0, ten timed plateaus) and locks fade by one pass every 5 s.
 * - pass: strength comes only from passes. Passing your own square again locks it one pass deeper (up to 3).
 * - hold: as pass, and a held square builds to strength 2 by itself in 2 s (like fortify, but gradual, and damage
 *   heals in 2 s, so a breach must be followed up quickly).
 * - presence: as pass, and your piece builds your squares within one step of it by one pass per second (up to 3):
 *   hovering near ground locks it down.
 */
const RAMP_V0_3_SPEED = {
  traversalTicks: 15,
  plateauTraversalTicks: [15, 13, 11, 9, 8, 7, 6, 5, 4, 3],
  timedPlateaus: { count: 10, untimedTicks: 18000 },
} as const;
export const MICRO_CONTROL_PASS_RULES_V0_1 = experimental(
  "micro-control-pass",
  "Control strength from passes, fading (experimental)",
  { ...RAMP_V0_3_SPEED, control: { cap: 3, fadePerSecond: 0.2 } },
);
export const MICRO_CONTROL_HOLD_RULES_V0_1 = experimental(
  "micro-control-hold",
  "Control strength from passes and time held (experimental)",
  { ...RAMP_V0_3_SPEED, control: { cap: 3, fadePerSecond: 0.2, holdPerSecond: 0.5, holdCap: 2 } },
);
export const MICRO_CONTROL_PRESENCE_RULES_V0_1 = experimental(
  "micro-control-presence",
  "Control strength from passes and time nearby (experimental)",
  { ...RAMP_V0_3_SPEED, control: { cap: 3, fadePerSecond: 0.2, presencePerSecond: 1, presenceRadius: 1 } },
);
/**
 * Two panels (decision 0024, experimental): two 8x8 panels side by side, one piece per player on each, one hand
 * per piece. Pieces never leave their panel; the score is squares across both panels, and dominance keeps
 * Micro's share (116 of 128 squares for 3 s). Speeds and plateaus as `micro-ramp@0.3.0`, with fortify (squares
 * held 2 s take two passes). A starting point for the sims and the first prototype; the speed curve is expected
 * to change.
 */
export const DUO_RULES_V0_1 = experimental("duo", "Valen Duo, two panels (experimental)", {
  traversalTicks: 15,
  plateauTraversalTicks: [15, 13, 11, 9, 8, 7, 6, 5, 4, 3],
  timedPlateaus: { count: 10, untimedTicks: 18000 },
  fortify: { afterTicks: 100 },
  panels: 2,
  dominanceCells: 116,
});
/**
 * Two panels at half speed (plan step 3.3): the duo@0.1.0 rules with every plateau twice as slow, 600 down to
 * 120 ms per square. The two-panel sims found today's curve overloads two panels; Josh chose half speed for the
 * first prototype (2026-12-10). No fortify: Josh found fortress mode "does not work in practice" and turned it off in
 * the live game (2026-12-10). Played by the web client's two-panel mode.
 */
export const DUO_RULES_V0_2 = experimental(
  "duo",
  "Valen Duo, two panels at half speed (experimental)",
  {
    traversalTicks: 30,
    plateauTraversalTicks: [30, 26, 22, 18, 16, 14, 12, 10, 8, 6],
    timedPlateaus: { count: 10, untimedTicks: 18000 },
    panels: 2,
    dominanceCells: 116,
  },
  "0.2.0",
);
/**
 * Easier two-panel rules (Josh, 2026-12-10: two panels at half speed "seems impossible"). duo@0.2.0 with:
 * slower: 1000 ms per square at the start, 240 ms at the end; keep going: pieces carry straight on through
 * junctions unless you turned them, so a piece you are not watching keeps moving; easy: both.
 */
const DUO_SLOW_PLATEAUS = [50, 44, 38, 32, 28, 24, 20, 16, 14, 12];
export const DUO_SLOW_RULES_V0_1 = experimental("duo-slow", "Valen Duo, two panels, slower (experimental)", {
  traversalTicks: 50,
  plateauTraversalTicks: DUO_SLOW_PLATEAUS,
  timedPlateaus: { count: 10, untimedTicks: 18000 },
  panels: 2,
  dominanceCells: 116,
});
export const DUO_STRAIGHT_RULES_V0_1 = experimental(
  "duo-straight",
  "Valen Duo, two panels, pieces keep going at junctions (experimental)",
  {
    traversalTicks: 30,
    plateauTraversalTicks: [30, 26, 22, 18, 16, 14, 12, 10, 8, 6],
    timedPlateaus: { count: 10, untimedTicks: 18000 },
    panels: 2,
    dominanceCells: 116,
    junctionDefault: "straight",
  },
);
export const DUO_EASY_RULES_V0_1 = experimental(
  "duo-easy",
  "Valen Duo, two panels, slower and pieces keep going (experimental)",
  {
    traversalTicks: 50,
    plateauTraversalTicks: [...DUO_SLOW_PLATEAUS],
    timedPlateaus: { count: 10, untimedTicks: 18000 },
    panels: 2,
    dominanceCells: 116,
    junctionDefault: "straight",
  },
);
/**
 * duo-easy with a chain of turns (Josh, 2026-12-10): up to four junctions' turns queued ahead, so a player can line
 * up a route on one panel, look after the other, and come back.
 */
export const DUO_CHAIN_RULES_V0_1 = experimental(
  "duo-chain",
  "Valen Duo, two panels, slower, keep going, chain four turns (experimental)",
  {
    traversalTicks: 50,
    plateauTraversalTicks: [...DUO_SLOW_PLATEAUS],
    timedPlateaus: { count: 10, untimedTicks: 18000 },
    panels: 2,
    dominanceCells: 116,
    junctionDefault: "straight",
    turnQueue: 4,
  },
);
/** Slower pieces with turns queued for the next two junctions. */
export const MICRO_SLOWQUEUE_RULES_V0_1 = experimental(
  "micro-slowqueue",
  "Slower pieces and two-turn queue (experimental)",
  { traversalTicks: 12, turnQueue: 2 },
);

/** Territory-weakness variants (decision 0012). */
export const MICRO_SUPPLY_RULES_V0_1 = experimental("micro-supply", "Supply lines (experimental)", {
  territory: { kind: "supply", anchor: "home", delayTicks: 0 },
});
export const MICRO_SUPPLY_DELAY_RULES_V0_1 = experimental(
  "micro-supply-delay",
  "Supply lines, 1 s to relink (experimental)",
  { territory: { kind: "supply", anchor: "home", delayTicks: 50 } },
);
export const MICRO_SUPPLY_PIECE_RULES_V0_1 = experimental(
  "micro-supply-piece",
  "Supply lines to home or piece (experimental)",
  { territory: { kind: "supply", anchor: "home+piece", delayTicks: 0 } },
);
export const MICRO_TRAIL_RULES_V0_1 = experimental("micro-trail", "Open trails (experimental)", {
  territory: { kind: "trail", lost: "neutral" },
});
export const MICRO_TRAIL_REVERT_RULES_V0_1 = experimental(
  "micro-trail-revert",
  "Open trails, cut trail reverts (experimental)",
  { territory: { kind: "trail", lost: "revert" } },
);
export const MICRO_TRAIL_STEAL_RULES_V0_1 = experimental(
  "micro-trail-steal",
  "Open trails, cutter takes the trail (experimental)",
  { territory: { kind: "trail", lost: "cutter" } },
);
export const MICRO_ENCLOSE_RULES_V0_1 = experimental("micro-enclose", "Enclosure of neutral squares (experimental)", {
  territory: { kind: "enclosure", maxCells: 12, takesEnemy: false },
});
export const MICRO_ENCLOSE_ALL_RULES_V0_1 = experimental(
  "micro-enclose-all",
  "Enclosure of any squares (experimental)",
  { territory: { kind: "enclosure", maxCells: 12, takesEnemy: true } },
);

/** Guard zones (decision 0014): your piece protects your squares around it. */
export const MICRO_GUARD_RULES_V0_1 = experimental("micro-guard", "Guard zone, 1 step (experimental)", {
  guardRadius: 1,
});
export const MICRO_GUARD2_RULES_V0_1 = experimental("micro-guard2", "Guard zone, 2 steps (experimental)", {
  guardRadius: 2,
});

/** Stronger defence rules, searched after the guard zones (decision 0014). */
export const MICRO_GUARD3_RULES_V0_1 = experimental("micro-guard3", "Guard zone, 3 steps (experimental)", {
  guardRadius: 3,
});
export const MICRO_GUARD_STILL_RULES_V0_1 = experimental(
  "micro-guard-still",
  "Guard zone while standing still (experimental)",
  { guardRadius: 2, guardWhileStopped: true },
);
export const MICRO_HELD_RULES_V0_1 = experimental("micro-held", "Score by time held (experimental)", {
  scoring: "held",
});
export const MICRO_HELD_GUARD2_RULES_V0_1 = experimental(
  "micro-held-guard2",
  "Score by time held, guard zone 2 steps (experimental)",
  { scoring: "held", guardRadius: 2 },
);

/**
 * The two rules that played best by hand (decision 0013): slower pieces (240 ms per square) with enclosure of
 * neutral squares, alone and with the two-turn queue.
 */
export const MICRO_SLOW_ENCLOSE_RULES_V0_1 = experimental(
  "micro-slow-enclose",
  "Slower pieces and enclosure of neutral squares (experimental)",
  { traversalTicks: 12, territory: { kind: "enclosure", maxCells: 12, takesEnemy: false } },
);
export const MICRO_SLOWQUEUE_ENCLOSE_RULES_V0_1 = experimental(
  "micro-slowqueue-enclose",
  "Slower pieces, two-turn queue and enclosure of neutral squares (experimental)",
  { traversalTicks: 12, turnQueue: 2, territory: { kind: "enclosure", maxCells: 12, takesEnemy: false } },
);

/** Every playable ruleset by `id@version`. Look rulesets up with `getRuleset`, which ignores inherited keys. */
export const RULESETS: Readonly<Record<string, ArcadeRules>> = Object.freeze(
  Object.fromEntries(
    [
      MICRO_RAMP_RULES_V0_3,
      MICRO_RAMP_RULES_V0_2,
      MICRO_RULES_V0_1,
      MICRO_RAMP_FORTIFY_RULES_V0_1,
      MICRO_SLOW_ENCLOSE_RULES_V0_1,
      MICRO_SLOWQUEUE_ENCLOSE_RULES_V0_1,
      MICRO_RUSH_RULES_V0_1,
      MICRO_RUSHQUEUE_RULES_V0_1,
      MICRO_BLITZ_RULES_V0_1,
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
      MICRO_SUPPLY_RULES_V0_1,
      MICRO_SUPPLY_DELAY_RULES_V0_1,
      MICRO_SUPPLY_PIECE_RULES_V0_1,
      MICRO_TRAIL_RULES_V0_1,
      MICRO_TRAIL_REVERT_RULES_V0_1,
      MICRO_TRAIL_STEAL_RULES_V0_1,
      MICRO_ENCLOSE_RULES_V0_1,
      MICRO_ENCLOSE_ALL_RULES_V0_1,
      MICRO_GUARD_RULES_V0_1,
      MICRO_GUARD2_RULES_V0_1,
      MICRO_GUARD3_RULES_V0_1,
      MICRO_GUARD_STILL_RULES_V0_1,
      MICRO_HELD_RULES_V0_1,
      MICRO_HELD_GUARD2_RULES_V0_1,
      MICRO_CONTROL_PASS_RULES_V0_1,
      MICRO_CONTROL_HOLD_RULES_V0_1,
      MICRO_CONTROL_PRESENCE_RULES_V0_1,
      DUO_RULES_V0_1,
      DUO_RULES_V0_2,
      DUO_SLOW_RULES_V0_1,
      DUO_STRAIGHT_RULES_V0_1,
      DUO_EASY_RULES_V0_1,
      DUO_CHAIN_RULES_V0_1,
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
