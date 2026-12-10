import {
  type ArcadeState,
  type Board,
  type Command,
  createRng,
  type Direction,
  directionBetween,
  distancesFrom,
  enclosedCells,
  exits,
  guardedCells,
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
  /** Under guard zones: enemy squares the opposing piece guards, while a choice is evaluated. */
  private guardedByOpponent: ReadonlySet<number> = new Set();
  /** Recent `bufferChance` rolls by "site:visit": whether that junction visit is planned ahead. */
  private bufferRolls = new Map<string, boolean>();

  constructor(
    readonly player: PlayerId,
    readonly profile: AiProfile,
    seed: number,
  ) {
    this.rng = createRng(seed);
  }

  /** An independent copy that will make exactly the same decisions from here (for coach forecasts). */
  clone(): ArcadeAi {
    const c = new ArcadeAi(this.player, this.profile, this.rng.state());
    c.decision = this.decision && { ...this.decision };
    c.next = this.next && { ...this.next };
    c.avoid = this.avoid && { ...this.avoid };
    c.leadTicks = this.leadTicks;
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
      if (!this.profile.buffersTurns && s.rules.junctionDefault !== "straight") {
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
    const jitter = this.profile.reactionJitterTicks ?? 0;
    const latency = this.profile.reactionTicks + (jitter > 0 ? this.rng.int(jitter + 1) : 0);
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
    if (this.rng.next() < this.profile.blunderRate)
      return { dir: options[this.rng.int(options.length)] as Direction, value: 0 };

    const opponentCell = pieceOf(s, (1 - this.player) as PlayerId).cell;
    const targetDist = distanceToUnowned(s, this.player);
    this.opponentDist =
      (this.profile.defendWeight ?? 0) > 0 || (this.profile.chaseWeight ?? 0) > 0
        ? distancesFrom(s.board, opponentCell)
        : null;
    // Guard zones: enemy squares around the opposing piece now cannot be taken (assumed to stay guarded).
    this.guardedByOpponent = new Set(guardedCells(s, other(this.player)));
    let best: Plan | null = null;
    for (const d of options) {
      const v = this.evaluate(
        s,
        from,
        d,
        this.profile.horizon,
        new Set(),
        new Set(),
        opponentCell,
        targetDist,
        0,
        0,
        0,
      );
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
   * Value of entering a square, judged as it will be when the piece gets there (`etaTicks` from now), if
   * nothing else changes first: a shield that will have expired is ignored, and a square that will have been
   * fortified by then needs two passes.
   */
  private squareValue(s: ArcadeState, c: number, etaTicks: number): number {
    const w = this.profile.enemyWeight;
    // The engine resolves an entry on the step that ends at the arrival tick, judging the square at the tick
    // before it (the step's own tick), so forecast for that tick.
    switch (squareStatus(s, this.player, c, s.tick + etaTicks - 1)) {
      case "neutral":
        return 1;
      case "own":
      case "shielded":
        return 0;
      case "breached-by-enemy":
        return 0.5;
      case "enemy":
      case "breached-by-me":
        return this.guardedByOpponent.has(c) ? 0 : w;
      case "fortified":
        // Half the value per pass: the first breaches it, a second pass in the same plan takes it.
        return w * 0.5;
    }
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
      }
    }
    time += 1;
    const end = path[path.length - 1] as number;
    // When nothing is left to claim nearby, steer toward the closest unclaimed territory.
    const territory = s.rules.territory ? this.territoryGain(s, claimed, opponentCell, secured, end) : 0;
    let best = (gain + territory + 0.5 / (1 + (targetDist[end] ?? 64))) / time - this.exposure(s, claimed, end);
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
    for (const c of added) claimed.delete(c);
    for (const c of addedBreach) breached.delete(c);
    return best;
  }

  /** Defence charge for ending a plan at `end`: own squares (claims included) the opponent is strictly closer to. */
  private exposure(s: ArcadeState, claimed: ReadonlySet<number>, end: number): number {
    const opp = this.opponentDist;
    if (opp === null) return 0;
    const chase = ((this.profile.chaseWeight ?? 0) * (opp[end] as number)) / 8;
    if ((this.profile.defendWeight ?? 0) === 0) return chase;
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
    return ((this.profile.defendWeight ?? 0) * exposed) / 8 + chase;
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
    const w = this.profile.enemyWeight;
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
