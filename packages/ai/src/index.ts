import {
  type ArcadeState,
  type Board,
  type Command,
  controlPassesToTake,
  controlStrength,
  createRng,
  type Direction,
  directionBetween,
  distancesFrom,
  enclosedCells,
  exits,
  guardedCells,
  MICRO_RULES_V0_1,
  NEUTRAL,
  opposite,
  type Piece,
  type PlayerId,
  pieceOf,
  type Rng,
  slidePath,
  squareStatus,
  ticksToEnter,
  traversalTicksNow,
  unsuppliedCells,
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
  /**
   * With `buffersTurns`, the chance (0..1, default 1) that it plans a given junction ahead; otherwise it waits to
   * reach that junction, like a player who does not plan ahead. Rolled once per junction visit from the AI's seeded
   * RNG (only when below 1, so profiles without it draw exactly as before).
   */
  readonly bufferChance?: number;
  /** Value of reclaiming an enemy square relative to a neutral one. */
  readonly enemyWeight: number;
  /**
   * Defence (default 0, off): each plan is charged `defendWeight / 8` per own square (claims included) that the
   * opponent's piece would be strictly closer to, in path steps, than this piece at the plan's end.
   */
  readonly defendWeight?: number;
  /**
   * Interception (default 0, off): each plan is charged `chaseWeight / 8` per path step between its end and the
   * opposing piece, so the piece shadows the raider to block it and retake behind it.
   */
  readonly chaseWeight?: number;
  /** Experiment-only strategy terms (decision 0021). Off by default; no menu opponent uses them. */
  readonly strategy?: StrategyTerms;
  /** Experiment-only model of human limits (decision 0021). Off by default; no menu opponent uses it. */
  readonly human?: HumanLimits;
}

/**
 * Strategy terms for the advanced-strategy experiment (decision 0021). Each is off when absent.
 * "Slow phase" means pieces are slower than the standard 120 ms per square (ramp plateaus I to IV);
 * "fast phase" is the rest.
 */
export interface StrategyTerms {
  /** Scaffolding, slow phase: each plan is charged `compactWeight / 8` per own border square it adds. */
  readonly compactWeight?: number;
  /** Scaffolding, fast phase: each plan is charged `decisionCost` per junction decision per unit of time. */
  readonly decisionCost?: number;
  /**
   * Counter-trap: an enemy square is worth `× (1 + counterWeight × min(d, 12) / 12)` where d is its distance from
   * the opposing piece, doubled while that piece stands on this player's ground (it has committed to a raid).
   */
  readonly counterWeight?: number;
  /**
   * Flooding, from `floodAtTicks` ticks per square or faster: enemy squares at least 4 steps from every square this
   * player raided in the last 5 s are worth `× (1 + floodWeight)`, and after 2 enemy squares in one plan each
   * further one is worth half: hit many places lightly instead of one deeply.
   */
  readonly floodWeight?: number;
  readonly floodAtTicks?: number;
  /** Fortress: enemy squares are worth nothing unless this player owned them before (repairs only). */
  readonly repairOnly?: boolean;
  /**
   * Lockdown (time-weighted control rules, decision 0026): passing one of its own squares is worth
   * `lockWeight × (1 − strength / cap)`, so the player spends time locking its ground deeper. Doubled for squares the
   * opposing piece is closer to than this one (the ones under threat), when `lockThreatened` is set.
   */
  readonly lockWeight?: number;
  readonly lockThreatened?: boolean;
  /** Apply `compactWeight` at every speed, not only while slow. */
  readonly compactAlways?: boolean;
  /**
   * Controlled compression: play `ahead` terms while leading by at least `lead` squares, `behind` terms while trailing
   * by at least `lead`, and the profile's own terms otherwise.
   */
  readonly situational?: {
    readonly lead: number;
    readonly ahead: SituationalTerms;
    readonly behind: SituationalTerms;
  };
}

/** Terms a situational strategy swaps in (they replace the profile's own values of the same name). */
export type SituationalTerms = Partial<Pick<AiProfile, "enemyWeight" | "defendWeight" | "chaseWeight" | "strategy">>;

/**
 * A simple model of human limits (decision 0021), added to the decision latency of each decision as extra ticks:
 * - bandwidth: `overloadTicks` per decision per second above `comfortPerSecond` (rate over the last 2 s);
 * - fatigue: `fatigueTicksPer100` per 100 decisions made so far this game;
 * - attention: `attentionTicks` per separate place (3+ squares apart on screen) where it lost squares in the last 3 s,
 *   beyond the first;
 * - misclicks: each decision goes a random other way with chance `misclickBase + misclickPerTick × extra ticks`.
 */
export interface HumanLimits {
  readonly comfortPerSecond: number;
  readonly overloadTicks: number;
  readonly fatigueTicksPer100: number;
  readonly attentionTicks: number;
  readonly misclickBase: number;
  readonly misclickPerTick: number;
}

/** Per-game counters for the human-limits model (experiments only). */
export interface AiLoadStats {
  decisions: number;
  misclicks: number;
  /** Sum of extra latency ticks over all decisions. */
  extraTicks: number;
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
  // Decision 0020: two steps between Novice and Intermediate. Planning the next junction while still sliding is
  // what makes Intermediate so much stronger (docs/experiments/2026-12-opponent-ladder.md), so these two plan ahead
  // half the time and always, at Novice speed and accuracy.
  {
    id: "improver",
    label: "Improver",
    reactionTicks: 14,
    horizon: 2,
    blunderRate: 0.2,
    buffersTurns: true,
    bufferChance: 0.5,
    enemyWeight: 1.2,
  },
  {
    id: "club",
    label: "Club",
    reactionTicks: 14,
    horizon: 2,
    blunderRate: 0.2,
    buffersTurns: true,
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

/**
 * Playing styles for the attack-and-defence lessons and experiments (decision 0014), all at the intermediate
 * skill level so that comparing them measures style, not speed. Not offered as menu opponents.
 */
export const STYLE_PROFILES: readonly AiProfile[] = [
  { id: "defender", label: "Defender", enemyWeight: 1.0, defendWeight: 1.5 },
  { id: "raider", label: "Raider", enemyWeight: 2.5, defendWeight: 0 },
  { id: "balanced", label: "Balanced", enemyWeight: 1.4, defendWeight: 0.6 },
  { id: "interceptor", label: "Interceptor", enemyWeight: 1.4, chaseWeight: 1.0 },
].map((p) => ({ ...p, reactionTicks: 8, horizon: 3, blunderRate: 0.03, buffersTurns: true }));

/** Controlled compression, ahead: shrink the border at every speed and mark the opposing piece. */
const COMPRESS: SituationalTerms = {
  enemyWeight: 1.4,
  chaseWeight: 0.6,
  strategy: { compactWeight: 1.5, compactAlways: true },
};
/** Controlled compression, behind: raid hard, deep (far from the opposing piece) and in many places. */
const CHAOS: SituationalTerms = {
  enemyWeight: 2.5,
  strategy: { counterWeight: 1.0, floodWeight: 1.0, floodAtTicks: 12 },
};

/**
 * Advanced-strategy experiment (decision 0021): four strategies Josh proposed, plus a control with the same skill
 * and no strategy terms. All at the intermediate skill level of the style profiles. Experiment only: not offered
 * as menu opponents.
 */
export const STRATEGY_PROFILES: readonly AiProfile[] = [
  { id: "control", label: "Control (no strategy)", enemyWeight: 1.4 },
  {
    id: "scaffold",
    label: "Scaffolding",
    enemyWeight: 1.4,
    strategy: { compactWeight: 1.0, decisionCost: 0.3 },
  },
  { id: "countertrap", label: "Counter-trap", enemyWeight: 1.4, strategy: { counterWeight: 1.0 } },
  { id: "flood", label: "Cognitive flooding", enemyWeight: 1.4, strategy: { floodWeight: 1.0, floodAtTicks: 7 } },
  { id: "fortress", label: "Fortress lock", enemyWeight: 1.4, defendWeight: 1.5, strategy: { repairOnly: true } },
  {
    id: "fortress-mark",
    label: "Fortress lock (marking)",
    enemyWeight: 1.4,
    chaseWeight: 0.6,
    strategy: { repairOnly: true },
  },
  // Time-weighted control experiment (decision 0026): deep lockdown of its own ground, everywhere or where threatened.
  { id: "lockdown", label: "Lockdown", enemyWeight: 1.4, strategy: { lockWeight: 0.6 } },
  {
    id: "lockdown-threat",
    label: "Lockdown (threatened ground)",
    enemyWeight: 1.4,
    strategy: { lockWeight: 0.6, lockThreatened: true },
  },
  {
    id: "compression",
    label: "Controlled compression",
    enemyWeight: 1.4,
    strategy: { situational: { lead: 4, ahead: COMPRESS, behind: CHAOS } },
  },
  {
    id: "compress-ahead",
    label: "Compression when ahead only",
    enemyWeight: 1.4,
    strategy: { situational: { lead: 4, ahead: COMPRESS, behind: {} } },
  },
  {
    id: "chaos-behind",
    label: "Chaos when behind only",
    enemyWeight: 1.4,
    strategy: { situational: { lead: 4, ahead: {}, behind: CHAOS } },
  },
].map((p) => ({ ...p, reactionTicks: 8, horizon: 3, blunderRate: 0.03, buffersTurns: true }));

/**
 * The human-limits preset used by the strategy experiment (decision 0021). Comfortable up to 3 decisions per second;
 * at full speed on advanced boards (about 5 per second) that adds about 80 ms per decision and a 2.5% misclick chance.
 */
export const HUMAN_LIMITS: HumanLimits = {
  comfortPerSecond: 3,
  overloadTicks: 2,
  fatigueTicksPer100: 0.5,
  attentionTicks: 2,
  misclickBase: 0.005,
  misclickPerTick: 0.005,
};

/** A style profile, optionally at another skill level's timing. Unknown ids resolve to balanced. */
export function styleProfile(
  id: string,
  timing: Partial<Pick<AiProfile, "reactionTicks" | "reactionJitterTicks" | "blunderRate" | "horizon">> = {},
): AiProfile {
  const base = STYLE_PROFILES.find((p) => p.id === id) ?? (STYLE_PROFILES[2] as AiProfile);
  return { ...base, ...timing };
}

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

/**
 * One decision in progress: where it applies, what was chosen at onset, and when it may land.
 * A decision belongs to one visit of its junction: `visit` is the piece's traversal count on arrival there,
 * so returning to the same junction after a loop is a new decision.
 */
interface Decision {
  site: number;
  visit: number;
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
  /** Path steps from the opponent's piece to every cell, while a choice is evaluated with a defence term. */
  private opponentDist: number[] | null = null;
  /** Path steps from this player's piece to every cell, while a choice is evaluated with `lockThreatened`. */
  private ownDist: number[] | null = null;
  /** Under guard zones: enemy squares the opposing piece guards, while a choice is evaluated. */
  private guardedByOpponent: ReadonlySet<number> = new Set();
  /** The terms in force for the decision being planned (see `situate`). */
  private p: AiProfile;
  /** Experiment-only state (strategy terms and the human-limits model). */
  private recentDecisions: number[] = [];
  private lostAt: { cell: number; tick: number }[] = [];
  private raidedAt: { cell: number; tick: number }[] = [];
  private everOwned: Set<number> | null = null;
  private extraTicksNow = 0;
  private raidDist: number[] | null = null;
  private frontierNow = 0;
  private planEnemy = 0;
  readonly load: AiLoadStats = { decisions: 0, misclicks: 0, extraTicks: 0 };
  /** Recent `bufferChance` rolls by "site:visit": whether that junction visit is planned ahead. */
  private bufferRolls = new Map<string, boolean>();

  constructor(
    readonly player: PlayerId,
    readonly profile: AiProfile,
    seed: number,
  ) {
    this.rng = createRng(seed);
    this.p = profile;
  }

  /** The profile's terms for the current score situation (controlled compression), else the profile itself. */
  private situate(s: ArcadeState): AiProfile {
    const sit = this.profile.strategy?.situational;
    if (!sit) return this.profile;
    const lead = (s.counts[this.player] as number) - (s.counts[other(this.player)] as number);
    const t = lead >= sit.lead ? sit.ahead : lead <= -sit.lead ? sit.behind : null;
    return t ? { ...this.profile, ...t } : this.profile;
  }

  /** An independent copy that will make exactly the same decisions from here (for coach forecasts). */
  clone(): ArcadeAi {
    const c = new ArcadeAi(this.player, this.profile, this.rng.state());
    c.decision = this.decision && { ...this.decision };
    c.next = this.next && { ...this.next };
    c.avoid = this.avoid && { ...this.avoid };
    c.leadTicks = this.leadTicks;
    c.recentDecisions = [...this.recentDecisions];
    c.lostAt = [...this.lostAt];
    c.raidedAt = [...this.raidedAt];
    c.everOwned = this.everOwned && new Set(this.everOwned);
    Object.assign(c.load, this.load);
    c.bufferRolls = new Map(this.bufferRolls);
    return c;
  }

  /**
   * Attention moved away (multi-panel play, `FieldAi`): drop any decision that has not landed yet, so it is not
   * completed "in the background" and is perceived afresh when attention returns. Landed decisions are kept.
   */
  interrupt(): void {
    if (this.decision && !this.decision.fired) this.decision = null;
    if (this.next && !this.next.fired) this.next = null;
  }

  /**
   * Whether this junction visit is planned ahead (see `bufferChance`): rolled once per site and visit, so the roll
   * made when queueing a second turn is the one used when that junction becomes the current one.
   */
  private plansAhead(site: number, visit: number): boolean {
    if (!this.profile.buffersTurns) return false;
    const chance = this.profile.bufferChance ?? 1;
    if (chance >= 1) return true;
    const key = `${site}:${visit}`;
    let yes = this.bufferRolls.get(key);
    if (yes === undefined) {
      yes = this.rng.next() < chance;
      this.bufferRolls.set(key, yes);
      // Only the current and the next junction matter: keep the map small.
      for (const old of this.bufferRolls.keys()) if (this.bufferRolls.size > 4) this.bufferRolls.delete(old);
    }
    return yes;
  }

  /** Commands to issue for the coming tick. Never mutates `s`. */
  think(s: ArcadeState): Command[] {
    if (s.result) return [];
    const piece = pieceOf(s, this.player);
    if (this.profile.human || this.profile.strategy) this.observe(s);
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
    let visit = s.stats[this.player].traversals;
    let arriving: Direction | null = null;
    let travelTicks = 0; // how long until the piece is at the decision site, by the engine's timing
    if (piece.heading === null) {
      site = piece.cell;
      this.next = null;
      // A fired move that did not take (blocked or ignored) needs a fresh decision; one waiting out a
      // junction grace hold has taken and will land when the hold ends.
      const holding = piece.grace > 0 && piece.buffered !== null;
      if (this.decision?.site === site && this.decision.fired && !holding) this.decision = null;
    } else {
      if (!this.p.buffersTurns && s.rules.junctionDefault !== "straight") {
        this.decision = null;
        this.next = null;
        return [];
      }
      // The next junction (or dead end) ahead, following corridors and forced corners.
      const path = slidePath(s.board, piece.cell, piece.heading);
      const end = path[path.length - 1];
      if (end === undefined) return [];
      site = end;
      visit += path.length;
      travelTicks = this.pathTicks(s, path) - piece.progress;
      const prev = path.length >= 2 ? (path[path.length - 2] as number) : piece.cell;
      arriving = directionBetween(s.board, prev, end);
      const buffers = this.plansAhead(site, visit);
      if (!buffers && s.rules.junctionDefault !== "straight") {
        this.decision = null;
        this.next = null;
        return [];
      }
      if (!buffers) {
        // A player who does not plan ahead only reacts on reaching a junction. Where pieces stop there, that is
        // the stopped case above; under keep-straight rules the piece carries on, so arriving at a junction
        // starts the decision for the next one, which lands after the usual latency.
        const heading = piece.heading;
        const atJunction =
          piece.progress <= 1 && exits(s.board, piece.cell).filter((x) => x !== opposite(heading)).length >= 2;
        const pending = this.decision !== null && this.decision.site === site && this.decision.visit === visit;
        if (!pending && !atJunction) return [];
      }
    }

    // The decision for the junction after next (two-turn queue) becomes the current one on arrival.
    const current = (d: Decision | null) => d !== null && d.site === site && d.visit === visit;
    if (current(this.next) && !current(this.decision)) {
      this.decision = this.next;
      this.next = null;
    }
    // A new decision starts when its site first becomes the one in front of us. It is planned from what
    // is visible now and lands after the decision latency, even if the piece rounds corners meanwhile.
    if (!current(this.decision)) {
      this.decision = this.decide(s, site, visit, arriving, travelTicks);
      this.next = null;
    }
    const d = this.decision as Decision;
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

  /** Experiment-only bookkeeping: squares lost and raided, and squares this player has ever owned. */
  private observe(s: ArcadeState): void {
    const me = this.player;
    if (this.everOwned === null) {
      this.everOwned = new Set();
      s.owner.forEach((o, c) => {
        if (o === me) this.everOwned?.add(c);
      });
    }
    // Any ownership change counts (claims, and enclosures under enclosure rules).
    s.owner.forEach((o, c) => {
      if (o === me) this.everOwned?.add(c);
    });
    for (const e of s.events) {
      if (e.type !== "claim" && e.type !== "enclosed") continue;
      if (e.player === me) {
        if (e.previous === other(me)) this.raidedAt.push({ cell: e.cell, tick: s.tick });
      } else if (e.previous === me) this.lostAt.push({ cell: e.cell, tick: s.tick });
    }
    this.lostAt = this.lostAt.filter((x) => s.tick - x.tick <= 150);
    this.raidedAt = this.raidedAt.filter((x) => s.tick - x.tick <= 250);
  }

  /** Extra decision latency in ticks from the human-limits model, now. */
  private humanExtraTicks(s: ArcadeState): number {
    const h = this.p.human;
    if (!h) return 0;
    this.recentDecisions = this.recentDecisions.filter((t) => s.tick - t < 100);
    const rate = this.recentDecisions.length / 2; // decisions per second over the last 2 s (50 ticks per second)
    const overload = h.overloadTicks * Math.max(0, rate - h.comfortPerSecond);
    const fatigue = (h.fatigueTicksPer100 * this.load.decisions) / 100;
    // Separate places on screen where squares were lost recently (3+ squares apart in either axis).
    const w = s.board.width;
    const places: number[] = [];
    for (const { cell } of this.lostAt) {
      const far = (p: number) =>
        Math.max(Math.abs((p % w) - (cell % w)), Math.abs(Math.floor(p / w) - Math.floor(cell / w))) >= 3;
      if (places.every(far)) places.push(cell);
    }
    const attention = h.attentionTicks * Math.max(0, places.length - 1);
    return Math.round(overload + fatigue + attention);
  }

  /** Under a two-turn queue, plan and queue the turn for the junction after the current site. */
  private queueSecondTurn(s: ArcadeState, piece: Piece, d: Decision, travelTicks: number): Command[] {
    if ((s.rules.turnQueue ?? 1) < 2 || d.dir === null || piece.heading === null || piece.buffered !== d.dir) return [];
    const path = slidePath(s.board, d.site, d.dir);
    const site2 = path[path.length - 1];
    if (site2 === undefined) return [];
    const visit2 = d.visit + path.length;
    if (!this.plansAhead(site2, visit2)) return []; // this junction is only decided on arrival
    if (this.next === null || this.next.site !== site2 || this.next.visit !== visit2) {
      const prev = path.length >= 2 ? (path[path.length - 2] as number) : d.site;
      const travel = travelTicks + this.pathTicks(s, path);
      this.next = this.decide(s, site2, visit2, directionBetween(s.board, prev, site2), travel);
    }
    const n = this.next;
    if (n.fired || n.dir === null || s.tick < n.fireTick || n.dir === opposite(piece.heading)) return [];
    n.fired = true;
    return piece.queued === n.dir ? [] : [{ type: "move", dir: n.dir }];
  }

  /** Ticks to travel `path` square by square under the active rules (slower entry into enemy squares included). */
  private pathTicks(s: ArcadeState, path: readonly number[]): number {
    let t = 0;
    for (const c of path) t += ticksToEnter(s, this.player, c);
    return t;
  }

  private decide(
    s: ArcadeState,
    site: number,
    visit: number,
    arriving: Direction | null,
    travelTicks: number,
  ): Decision {
    const jitter = this.p.reactionJitterTicks ?? 0;
    const extra = this.humanExtraTicks(s);
    this.extraTicksNow = extra;
    if (this.p.human) {
      this.recentDecisions.push(s.tick);
      this.load.decisions++;
      this.load.extraTicks += extra;
    }
    const latency = this.p.reactionTicks + (jitter > 0 ? this.rng.int(jitter + 1) : 0) + extra;
    // Time-dependent square values (shield expiry) are judged at when the piece can actually get there:
    // after the decision lands, and not before it reaches the site.
    this.leadTicks = Math.max(latency, travelTicks);
    const plan = this.choose(s, site, arriving);
    return { site, visit, dir: plan?.dir ?? null, fireTick: s.tick + latency, fired: false };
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
    if (this.rng.next() < this.p.blunderRate)
      return { dir: options[this.rng.int(options.length)] as Direction, value: 0 };

    this.p = this.situate(s);
    const opponentCell = pieceOf(s, (1 - this.player) as PlayerId).cell;
    // A fortress only heads for squares it may take: neutral ones and its own lost squares.
    const targetDist = this.p.strategy?.repairOnly
      ? multiDistances(
          s.board,
          s.owner.flatMap((o, c) => (o === NEUTRAL || (o !== this.player && this.everOwned?.has(c)) ? [c] : [])),
        )
      : distanceToUnowned(s, this.player);
    const st = this.p.strategy;
    this.opponentDist =
      (this.p.defendWeight ?? 0) > 0 ||
      (this.p.chaseWeight ?? 0) > 0 ||
      (st?.counterWeight ?? 0) > 0 ||
      st?.lockThreatened
        ? distancesFrom(s.board, opponentCell)
        : null;
    this.ownDist = st?.lockThreatened ? distancesFrom(s.board, pieceOf(s, this.player).cell) : null;
    this.raidDist =
      (st?.floodWeight ?? 0) > 0 && this.fastEnough(s, st?.floodAtTicks ?? 7)
        ? multiDistances(
            s.board,
            this.raidedAt.map((x) => x.cell),
          )
        : null;
    this.frontierNow = (st?.compactWeight ?? 0) > 0 ? frontier(s, this.player, new Set()) : 0;
    this.planEnemy = 0;
    // Guard zones: enemy squares around the opposing piece now cannot be taken (assumed to stay guarded).
    this.guardedByOpponent = new Set(guardedCells(s, other(this.player)));
    let best: Plan | null = null;
    for (const d of options) {
      const v = this.evaluate(s, from, d, this.p.horizon, new Set(), new Set(), opponentCell, targetDist, 0, 0, 0);
      // Tiny deterministic jitter breaks ties without systematic bias.
      const value = v + this.rng.next() * 1e-6;
      if (!best || value > best.value) best = { dir: d, value };
    }
    const h = this.p.human;
    if (h && best && options.length > 1 && this.rng.next() < h.misclickBase + h.misclickPerTick * this.extraTicksNow) {
      const others = options.filter((d) => d !== best?.dir);
      this.load.misclicks++;
      return { dir: others[this.rng.int(others.length)] as Direction, value: 0 };
    }
    return best;
  }

  /** Whether pieces now move at `ticks` ticks per square or faster. */
  private fastEnough(s: ArcadeState, ticks: number): boolean {
    return traversalTicksNow(s) <= ticks;
  }

  /** Strategy multiplier for taking enemy square `c` (1 without strategy terms). */
  private enemyFactor(s: ArcadeState, c: number): number {
    const st = this.p.strategy;
    if (!st) return 1;
    if (st.repairOnly && !this.everOwned?.has(c)) return 0;
    let f = 1;
    if ((st.counterWeight ?? 0) > 0 && this.opponentDist) {
      const committed = s.owner[pieceOf(s, other(this.player)).cell] === this.player ? 2 : 1;
      f *= 1 + ((st.counterWeight as number) * committed * Math.min(this.opponentDist[c] as number, 12)) / 12;
    }
    if (this.raidDist) {
      if ((this.raidDist[c] as number) >= 4) f *= 1 + (st.floodWeight as number);
      if (this.planEnemy >= 2) f *= 0.5;
    }
    return f;
  }

  /** Direction rank as seen from this player's side of the panel. */
  private orient(d: Direction): number {
    const r = this.player === 0 ? d : opposite(d);
    return r === 1 ? 0 : r === 2 ? 1 : r === 4 ? 2 : 3;
  }

  /**
   * Value of entering a square, judged as it will be when the piece gets there (`etaTicks` from now), if
   * nothing else changes first: a shield that will have expired is ignored, and a square that will have been
   * fortified by then needs two passes.
   */
  private squareValue(s: ArcadeState, c: number, etaTicks: number): number {
    const w = this.p.enemyWeight;
    // The engine resolves an entry on the step that ends at the arrival tick, judging the square at the tick
    // before it (the step's own tick), so forecast for that tick.
    const at = s.tick + etaTicks - 1;
    switch (squareStatus(s, this.player, c, at)) {
      case "neutral":
        return 1;
      case "own":
        return this.lockValue(s, c);
      case "shielded":
        return 0;
      case "breached-by-enemy":
        return 0.5;
      case "enemy":
      case "breached-by-me":
        return this.guardedByOpponent.has(c) ? 0 : w * this.enemyFactor(s, c);
      case "fortified":
        // Shared out per pass: the first breaches it, a second pass in the same plan takes it (time-weighted
        // control can need three).
        if (!s.rules.control) return w * 0.5 * this.enemyFactor(s, c);
        return (w * this.enemyFactor(s, c)) / controlPassesToTake(s, this.player, c, at);
    }
  }

  /** Lockdown value of passing an own square under time-weighted control (0 without a lock term). */
  private lockValue(s: ArcadeState, c: number): number {
    const lw = this.p.strategy?.lockWeight ?? 0;
    const ctl = s.rules.control;
    if (lw <= 0 || !ctl) return 0;
    const room = 1 - controlStrength(s, c) / ctl.cap;
    if (room <= 0) return 0;
    const threatened =
      this.p.strategy?.lockThreatened && this.opponentDist !== null && this.ownDist !== null
        ? (this.opponentDist[c] as number) < (this.ownDist[c] as number)
        : false;
    return lw * room * (threatened ? 2 : 1);
  }

  /**
   * Best achievable claim rate (value per square-time travelled) along slide sequences. Time is in units of one
   * standard traversal and follows the engine's entry timing, so slower entry into enemy squares costs time.
   */
  private evaluate(
    s: ArcadeState,
    from: number,
    d: Direction,
    depth: number,
    claimed: Set<number>,
    breached: Set<number>,
    opponentCell: number,
    targetDist: number[],
    gainSoFar: number,
    timeSoFar: number,
    securedSoFar: number,
  ): number {
    let path = slidePath(s.board, from, d);
    const blockedAt = path.indexOf(opponentCell);
    if (blockedAt >= 0) path = path.slice(0, blockedAt);
    if (path.length === 0) return gainSoFar / (timeSoFar + 2) - 0.05; // would bump straight into something

    let gain = gainSoFar;
    const rule = s.rules.territory;
    const trail = rule?.kind === "trail";
    // Supply lines: the opponent's home square cannot be taken, so it is worth nothing to a plan.
    const protectedHome =
      rule?.kind === "supply" && s.owner[s.board.starts[other(this.player)]] === other(this.player)
        ? s.board.starts[other(this.player)]
        : -1;
    // Open trails: squares secured so far — the existing trail plus this plan's claims made before its latest
    // return to a banked square. Claims after that return stay provisional and earn no banking value.
    let secured = securedSoFar;
    const added: number[] = [];
    const addedBreach: number[] = [];
    const T = traversalTicksNow(s);
    let time = timeSoFar;
    for (const c of path) {
      time += ticksToEnter(s, this.player, c) / T;
      if (claimed.has(c) || c === protectedHome) continue;
      if (trail && s.owner[c] === this.player && s.provisional[c] !== this.player)
        secured = s.provisional.filter((p) => p === this.player).length + claimed.size;
      const eta = this.leadTicks + time * T;
      const v = this.squareValue(s, c, eta);
      if (v <= 0) continue;
      gain += v;
      const fortified = squareStatus(s, this.player, c, s.tick + eta - 1) === "fortified";
      if (fortified && !breached.has(c)) {
        breached.add(c); // first pass breaches it; a later pass in this plan can still take it
        addedBreach.push(c);
      } else {
        claimed.add(c);
        added.push(c);
        if (s.owner[c] === other(this.player)) this.planEnemy++;
      }
    }
    time += 1;
    const end = path[path.length - 1] as number;
    // When nothing is left to claim nearby, steer toward the closest unclaimed territory.
    const territory = s.rules.territory ? this.territoryGain(s, claimed, opponentCell, secured, end) : 0;
    let best =
      (gain + territory + 0.5 / (1 + (targetDist[end] ?? 64))) / time -
      this.exposure(s, claimed, end) -
      this.strategyCharge(s, claimed, depth, time);
    if (depth > 1 && blockedAt < 0) {
      const prev = path.length >= 2 ? (path[path.length - 2] as number) : from;
      const arriving = directionBetween(s.board, prev, end);
      for (const nd of exits(s.board, end)) {
        if (arriving !== null && nd === opposite(arriving)) continue;
        best = Math.max(
          best,
          this.evaluate(s, end, nd, depth - 1, claimed, breached, opponentCell, targetDist, gain, time, secured),
        );
      }
    }
    for (const c of added) {
      claimed.delete(c);
      if (s.owner[c] === other(this.player)) this.planEnemy--;
    }
    for (const c of addedBreach) breached.delete(c);
    return best;
  }

  /** Scaffolding charges: border squares added while slow, decisions per unit of time while fast. */
  private strategyCharge(s: ArcadeState, claimed: ReadonlySet<number>, depth: number, time: number): number {
    const st = this.p.strategy;
    if (!st) return 0;
    const slow = traversalTicksNow(s) > MICRO_RULES_V0_1.traversalTicks;
    if ((slow || st.compactAlways) && (st.compactWeight ?? 0) > 0)
      return ((st.compactWeight as number) * (frontier(s, this.player, claimed) - this.frontierNow)) / 8;
    if (!slow && (st.decisionCost ?? 0) > 0) return ((st.decisionCost as number) * (this.p.horizon - depth + 1)) / time;
    return 0;
  }

  /** Defence charge for ending a plan at `end`: own squares (claims included) the opponent is strictly closer to. */
  private exposure(s: ArcadeState, claimed: ReadonlySet<number>, end: number): number {
    const opp = this.opponentDist;
    if (opp === null) return 0;
    const chase = ((this.p.chaseWeight ?? 0) * (opp[end] as number)) / 8;
    if ((this.p.defendWeight ?? 0) === 0) return chase;
    const mine = distancesFrom(s.board, end);
    const guard = s.rules.guardRadius ?? 0; // squares inside our own guard zone at the plan's end are safe
    let exposed = 0;
    s.owner.forEach((o, c) => {
      if (
        (o === this.player || claimed.has(c)) &&
        (opp[c] as number) < (mine[c] as number) &&
        (mine[c] as number) > guard
      )
        exposed++;
    });
    return ((this.p.defendWeight ?? 0) * exposed) / 8 + chase;
  }

  /**
   * Extra value a plan earns under a territory-weakness rule, beyond the squares it passes through, following the
   * engine's transitions for the board as it would be after the plan (nothing else changing):
   * - supply lines: opposing squares the plan cuts off, minus this player's own squares (claims included) that
   *   would be cut off where the plan ends, plus squares of its own it relinks;
   * - open trails: cutting the opponent's trail (each square valued by where the rule sends it, with the plan's
   *   claims of those squares counted at their post-cut value), and banking its own trail;
   * - enclosure: squares the plan would enclose.
   */
  private territoryGain(
    s: ArcadeState,
    claimed: ReadonlySet<number>,
    opponentCell: number,
    secured: number,
    endCell: number,
  ): number {
    const rule = s.rules.territory;
    if (!rule) return 0;
    const me = this.player;
    const opp = other(me);
    const w = this.p.enemyWeight;
    if (rule.kind === "trail") {
      let gain = 0;
      const oppTrail: number[] = [];
      s.provisional.forEach((p, c) => {
        if (p === opp) oppTrail.push(c);
      });
      if (oppTrail.length > 0 && [...claimed].some((c) => s.provisional[c] === opp)) {
        for (const c of oppTrail) {
          // neutral: the opponent loses it; cutter: it becomes ours; revert: ours again if it was ours before.
          const ours = rule.lost === "cutter" || (rule.lost === "revert" && s.prevOwner[c] === me);
          gain += ours ? 1 + w : 1;
          // The plan valued claiming this square as an enemy square, but the cut resolves first: entering it
          // then claims a neutral square (worth 1), or nothing more if the cut already made it ours.
          if (claimed.has(c)) gain += (ours ? 0 : 1) - w;
        }
      }
      gain += 0.5 * secured; // securing the trail is worth part of what it would cost to lose it
      return gain;
    }
    const owner = s.owner.slice();
    for (const c of claimed) owner[c] = me; // the plan never claims a protected home (see evaluate)
    if (rule.kind === "supply") {
      const factor = rule.delayTicks > 0 ? 0.5 : 1;
      const anchorsOf = (p: PlayerId, piece: number) =>
        rule.anchor === "home" ? [s.board.starts[p]] : [s.board.starts[p], piece];
      const cut = unsuppliedCells(s.board, owner, opp, anchorsOf(opp, opponentCell)).length;
      // Our own squares cut off where the plan ends turn neutral: each loses its ownership value (1). A claimed
      // enemy square keeps its denial value (w - 1), because the opponent has still lost it.
      const ownLoss = unsuppliedCells(s.board, owner, me, anchorsOf(me, endCell)).length;
      const cutNow = unsuppliedCells(s.board, s.owner, me, anchorsOf(me, pieceOf(s, me).cell)).length;
      return (cut + cutNow - ownLoss) * factor;
    }
    let gain = 0;
    for (const c of enclosedCells(s.board, owner, me, rule, [opponentCell])) gain += owner[c] === opp ? w : 1;
    return gain;
  }
}

/** Own squares (claims included) with a path to a square this player does not own: the border to defend. */
function frontier(s: ArcadeState, player: PlayerId, claimed: ReadonlySet<number>): number {
  const b = s.board;
  const mine = (c: number) => s.owner[c] === player || claimed.has(c);
  let n = 0;
  for (let c = 0; c < s.owner.length; c++) {
    if (!mine(c)) continue;
    for (const d of exits(b, c)) {
      const nb = d === 1 ? c - b.width : d === 4 ? c + b.width : d === 2 ? c + 1 : c - 1;
      if (!mine(nb)) {
        n++;
        break;
      }
    }
  }
  return n;
}

/** Path steps from the nearest of `sources` to every cell (64 where there are none). */
function multiDistances(b: Board, sources: readonly number[]): number[] {
  const dist = new Array<number>(b.width * b.height).fill(-1);
  const queue: number[] = [];
  for (const c of sources)
    if (dist[c] === -1) {
      dist[c] = 0;
      queue.push(c);
    }
  for (let qi = 0; qi < queue.length; qi++) {
    const c = queue[qi] as number;
    for (const d of exits(b, c)) {
      const n = d === 1 ? c - b.width : d === 4 ? c + b.width : d === 2 ? c + 1 : c - 1;
      if (dist[n] === -1) {
        dist[n] = (dist[c] as number) + 1;
        queue.push(n);
      }
    }
  }
  return dist.map((x) => (x < 0 ? 64 : x));
}

/** Opponent of a player. */
const other = (p: PlayerId): PlayerId => (1 - p) as PlayerId;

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

export * from "./field.js";
