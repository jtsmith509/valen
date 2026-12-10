import {
  autoContinue,
  type Board,
  cellCount,
  distancesFrom,
  exits,
  fieldProblems,
  homeSquares,
  panelCount,
  panelStartsOf,
  step as pathStep,
} from "./board.js";
import { type Direction, opposite } from "./directions.js";
import { type ArcadeRules, type ControlRule, type JunctionDefault, plateauIndex } from "./rules.js";
import { enclosedCells, unsuppliedCells } from "./territory.js";

/** 0 = Blue, 1 = Amber. */
export type PlayerId = 0 | 1;
export const NEUTRAL = -1;
export const PLAYER_NAMES = ["Blue", "Amber"] as const;

/**
 * A player's command. `piece` is the slot of the piece it steers (its panel, 0 = leftmost) on a multi-panel field
 * (decision 0024); omitted = 0, the only piece on a single panel.
 */
export type Command =
  | { readonly type: "move"; readonly dir: Direction; readonly piece?: number }
  | { readonly type: "stop"; readonly piece?: number }
  | { readonly type: "resign" };

export interface Piece {
  /** Index in `ArcadeState.pieces`: slot * 2 + owner, so a piece's opposite number on its panel is `id ^ 1`. */
  readonly id: number;
  readonly owner: PlayerId;
  cell: number;
  /** Current travel direction, null when stopped. */
  heading: Direction | null;
  /** Ticks accumulated toward entering the next square. */
  progress: number;
  /** Buffered turn to take at the next decision point (spec 7.4). */
  buffered: Direction | null;
  /** Turn for the junction after that (only when the ruleset's turnQueue is 2 or more). */
  queued: Direction | null;
  /** Turns for the junctions after those, in order (only when turnQueue is 3 or 4: a chain of turns). */
  later: Direction[];
  /** Ticks left of a junction grace hold (stopped piece; 0 = none). */
  grace: number;
  /**
   * Squares this piece has entered since it last stopped. A player's `currentChain` is the longest of their
   * pieces' chains, so the statistic does not depend on the order pieces are processed in (decision 0024).
   */
  chain: number;
}

export interface PlayerStats {
  traversals: number;
  commands: number;
  currentChain: number;
  longestChain: number;
  collisions: number;
}

export type GameEvent =
  | { readonly type: "claim"; readonly cell: number; readonly player: PlayerId; readonly previous: number }
  | { readonly type: "blocked"; readonly piece: number; readonly cell: number; readonly target: number }
  | { readonly type: "stopped"; readonly piece: number; readonly cell: number }
  /** A queued turn was not taken at `cell` (no exit that way); the rest of the queue was dropped with it. */
  | { readonly type: "skipped"; readonly piece: number; readonly cell: number; readonly dir: Direction }
  /** A move opposite the piece's heading turned it around on the spot (and cleared its queue). */
  | { readonly type: "reversed"; readonly piece: number; readonly cell: number }
  | { readonly type: "breach"; readonly cell: number; readonly player: PlayerId }
  | { readonly type: "repair"; readonly cell: number; readonly player: PlayerId }
  | { readonly type: "shielded"; readonly cell: number; readonly player: PlayerId }
  /** Territory rules: `player` lost `cell` (cut off from supply, or a cut trail). */
  | { readonly type: "cut"; readonly cell: number; readonly player: PlayerId; readonly to: number }
  /** Territory rules: `player` gained `cell` by enclosing it. */
  | { readonly type: "enclosed"; readonly cell: number; readonly player: PlayerId; readonly previous: number };

export interface MatchResult {
  readonly winner: PlayerId | null;
  readonly reason: "dominance" | "time" | "resignation";
  readonly tick: number;
  readonly counts: readonly [number, number];
}

export interface ArcadeState {
  readonly rules: ArcadeRules;
  readonly board: Board;
  /**
   * The match time limit in ticks, or null for untimed. Defaults to the ruleset's `durationTicks`; a match can
   * choose another limit at creation (a match option, recorded in replays) without changing the ruleset.
   */
  readonly durationTicks: number | null;
  tick: number;
  /** Territorial owner per cell: NEUTRAL, 0 or 1. Ownership is separate from occupancy (spec 7.5). */
  owner: number[];
  counts: [number, number];
  /** Tick at which each cell's current owner claimed it (start squares: 0). */
  claimedAt: number[];
  /** Fortified squares: the player who has breached it once, or NEUTRAL. */
  breach: number[];
  /** Open-trail rules: the player whose provisional trail includes each cell, or NEUTRAL. */
  provisional: number[];
  /** Open-trail rules: each provisional cell's owner before it was claimed. */
  prevOwner: number[];
  /** Supply rules with a delay: tick a cell was first found cut off, or -1. */
  cutAt: number[];
  pieces: Piece[];
  stats: [PlayerStats, PlayerStats];
  dominance: { player: PlayerId | null; ticks: number };
  /** Square-ticks held so far (each tick adds each player's square count). Used by "held" scoring. */
  held: [number, number];
  /**
   * Time-weighted control rules: each owned cell's strength in fixed point (`CONTROL_UNIT` = one pass); 0 when
   * neutral. Unused (all 0) under other rules.
   */
  strength: number[];
  result: MatchResult | null;
  /** Events produced by the most recent tick (for presentation only). */
  events: GameEvent[];
}

const emptyStats = (): PlayerStats => ({ traversals: 0, commands: 0, currentChain: 0, longestChain: 0, collisions: 0 });

/**
 * Reasons a ruleset cannot be played on a board, or an empty list. Guards experiments that combine
 * alternate panel sizes with fixed rules (e.g. a 58-square dominance threshold on a 36-square panel).
 */
export function compatibilityProblems(rules: ArcadeRules, board: Board): string[] {
  const n = cellCount(board);
  const problems: string[] = [];
  const posInt = (x: number) => Number.isInteger(x) && x > 0;
  if (board.masks.length !== n) problems.push(`board has ${board.masks.length} masks for ${n} cells`);
  const [a, b] = board.starts;
  const cellIndex = (x: number) => Number.isInteger(x) && x >= 0 && x < n;
  if (!cellIndex(a) || !cellIndex(b) || a === b) problems.push("start squares must be two distinct cell indices");
  problems.push(...fieldProblems(board));
  const panels = rules.panels ?? 1;
  if (!(Number.isInteger(panels) && panels >= 1 && panels <= 3)) problems.push("panels must be 1, 2 or 3");
  else if (panelCount(board) !== panels)
    problems.push(`ruleset plays on ${panels} panel(s) but the board has ${panelCount(board)}`);
  if (!posInt(rules.tickMs) || !posInt(rules.traversalTicks) || !posInt(rules.dominanceTicks))
    problems.push("tickMs, traversalTicks and dominanceTicks must be positive integers");
  if (rules.durationTicks !== null && !posInt(rules.durationTicks)) problems.push("durationTicks must be positive");
  const nonNegInt = (x: number | undefined) => x === undefined || (Number.isInteger(x) && x >= 0);
  if (!nonNegInt(rules.shieldTicks) || !nonNegInt(rules.enemyExtraTicks) || !nonNegInt(rules.junctionGraceTicks))
    problems.push("shieldTicks, enemyExtraTicks and junctionGraceTicks must be non-negative integers");
  if (!nonNegInt(rules.guardRadius)) problems.push("guardRadius must be a non-negative integer");
  if (rules.fortify !== undefined && !posInt(rules.fortify.afterTicks))
    problems.push("fortify.afterTicks must be a positive integer");
  if (rules.control !== undefined) problems.push(...controlProblems(rules));
  if (rules.turnQueue !== undefined && ![1, 2, 3, 4].includes(rules.turnQueue))
    problems.push("turnQueue must be 1, 2, 3 or 4");
  const tp = rules.timedPlateaus;
  if (tp !== undefined && !(posInt(tp.count) && tp.count <= 10 && posInt(tp.untimedTicks)))
    problems.push("timedPlateaus needs a count from 1 to 10 and positive untimedTicks");
  const plateaus = tp ? tp.count : rules.plateauThresholds.length + 1;
  if (
    rules.plateauTraversalTicks !== undefined &&
    (rules.plateauTraversalTicks.length !== plateaus || !rules.plateauTraversalTicks.every(posInt))
  )
    problems.push("plateauTraversalTicks needs one positive integer per plateau");
  if (!rules.plateauThresholds.every((x, i, xs) => posInt(x) && (i === 0 || x > (xs[i - 1] as number))))
    problems.push("plateauThresholds must be increasing positive integers");
  if (!(Number.isInteger(rules.dominanceCells) && rules.dominanceCells > n / 2 && rules.dominanceCells <= n))
    problems.push(`dominanceCells ${rules.dominanceCells} must be a majority of the ${n} cells and at most ${n}`);
  return problems;
}

/** Per-match options that do not change the ruleset. */
export interface MatchOptions {
  /** Time limit in ticks (a positive integer), or null for untimed. Omitted: the ruleset's default. */
  readonly durationTicks?: number | null;
}

/** Whether a time limit is valid: null (untimed) or a positive integer number of ticks. */
export function isValidDuration(d: unknown): d is number | null {
  return d === null || (typeof d === "number" && Number.isSafeInteger(d) && d > 0);
}

export function createMatch(rules: ArcadeRules, board: Board, options: MatchOptions = {}): ArcadeState {
  const problems = compatibilityProblems(rules, board);
  if (problems.length > 0)
    throw new Error(`ruleset ${rules.id}@${rules.version} incompatible with board: ${problems.join("; ")}`);
  const durationTicks = options.durationTicks === undefined ? rules.durationTicks : options.durationTicks;
  if (!isValidDuration(durationTicks))
    throw new RangeError(`match time limit must be a positive integer number of ticks or null, got ${durationTicks}`);
  const owner = new Array<number>(cellCount(board)).fill(NEUTRAL);
  const startPairs = panelStartsOf(board);
  const pieces: Piece[] = [];
  startPairs.forEach((pair, slot) => {
    for (const p of [0, 1] as const) {
      owner[pair[p]] = p;
      pieces.push({
        id: slot * 2 + p,
        owner: p,
        cell: pair[p],
        heading: null,
        progress: 0,
        buffered: null,
        queued: null,
        later: [],
        grace: 0,
        chain: 0,
      });
    }
  });
  return {
    rules,
    board,
    durationTicks,
    tick: 0,
    owner,
    counts: [startPairs.length, startPairs.length],
    claimedAt: new Array<number>(owner.length).fill(0),
    breach: new Array<number>(owner.length).fill(NEUTRAL),
    provisional: new Array<number>(owner.length).fill(NEUTRAL),
    prevOwner: new Array<number>(owner.length).fill(NEUTRAL),
    cutAt: new Array<number>(owner.length).fill(-1),
    pieces,
    stats: [emptyStats(), emptyStats()],
    dominance: { player: null, ticks: 0 },
    held: [0, 0],
    strength: owner.map((o) => (rules.control && o !== NEUTRAL ? CONTROL_UNIT : 0)),
    result: null,
    events: [],
  };
}

export function cloneState(s: ArcadeState): ArcadeState {
  return {
    ...s,
    owner: [...s.owner],
    counts: [s.counts[0], s.counts[1]],
    claimedAt: [...s.claimedAt],
    breach: [...s.breach],
    provisional: [...s.provisional],
    prevOwner: [...s.prevOwner],
    cutAt: [...s.cutAt],
    pieces: s.pieces.map((p) => ({ ...p, later: [...p.later] })),
    stats: [{ ...s.stats[0] }, { ...s.stats[1] }],
    dominance: { ...s.dominance },
    held: [s.held[0], s.held[1]],
    strength: [...s.strength],
    events: [...s.events],
  };
}

/** Score model A: dynamic territorial control, 100 x controlled / total (spec 8.2). */
export function score(s: ArcadeState, p: PlayerId): number {
  return (100 * s.counts[p]) / s.owner.length;
}

export function combinedTraversals(s: ArcadeState): number {
  return s.stats[0].traversals + s.stats[1].traversals;
}

export function plateau(s: ArcadeState): number {
  const tp = s.rules.timedPlateaus;
  if (!tp) return plateauIndex(s.rules, combinedTraversals(s));
  // Timed plateaus (decision 0022): equal shares of the match's time limit, or one per untimedTicks if untimed.
  const i =
    s.durationTicks === null ? Math.floor(s.tick / tp.untimedTicks) : Math.floor((s.tick * tp.count) / s.durationTicks);
  return Math.min(tp.count - 1, i);
}

/** Number of plateaus in this match's rules. */
export function plateauCount(rules: ArcadeRules): number {
  return rules.timedPlateaus ? rules.timedPlateaus.count : rules.plateauThresholds.length + 1;
}

export function remainingTicks(s: ArcadeState): number | null {
  return s.durationTicks === null ? null : Math.max(0, s.durationTicks - s.tick);
}

/** A player's piece in slot 0: the only piece on a single panel, the leftmost panel's piece on a field. */
export function pieceOf(s: ArcadeState, p: PlayerId): Piece {
  return s.pieces[p] as Piece;
}

/** A player's piece in `slot` (its panel), or undefined when there is no such slot. */
export function pieceInSlot(s: ArcadeState, p: PlayerId, slot: number): Piece | undefined {
  return Number.isInteger(slot) && slot >= 0 ? s.pieces[slot * 2 + p] : undefined;
}

/** All of a player's pieces, in slot order. */
export function piecesOf(s: ArcadeState, p: PlayerId): Piece[] {
  return s.pieces.filter((pc) => pc.owner === p);
}

/** The slot (panel) a piece belongs to. */
export const pieceSlot = (pc: Pick<Piece, "id">): number => pc.id >> 1;

/**
 * Apply one movement command for one player. Commands only ever touch the issuing player's own piece,
 * so the order in which the two players' commands are applied within a tick cannot matter.
 * Illegal commands are ignored and do not mutate state. Resignation is not handled here: it is a
 * separate terminal phase that sees both players' inputs at once (see stepMatch).
 */
function applyCommand(s: ArcadeState, player: PlayerId, cmd: Command): void {
  if (cmd.type === "resign") return; // handled in the terminal phase of stepMatch
  const piece = pieceInSlot(s, player, cmd.piece ?? 0);
  if (piece === undefined) return; // no such piece: ignored like any illegal command
  if (cmd.type === "stop") {
    if (piece.heading === null && piece.grace > 0) {
      // Junction grace hold: stop withdraws a turn given during the hold but does not end the hold.
      if (piece.buffered !== null) s.stats[player].commands++;
      piece.buffered = null;
      piece.queued = null;
      piece.later = [];
      return;
    }
    if (piece.heading !== null || piece.buffered !== null) s.stats[player].commands++;
    stopPiece(s, piece);
    return;
  }
  const dir = cmd.dir;
  if (piece.heading === null && piece.grace > 0) {
    // Junction grace hold: the turn is taken when the hold ends (any exit, including back).
    if (pathStep(s.board, piece.cell, dir) < 0 || piece.buffered === dir) return;
    piece.buffered = dir;
    s.stats[player].commands++;
    return;
  }
  if (piece.heading === null) {
    if (pathStep(s.board, piece.cell, dir) < 0) return; // no path that way
    piece.heading = dir;
    piece.progress = 0;
    piece.buffered = null;
    s.stats[player].commands++;
    return;
  }
  if (dir === opposite(piece.heading)) {
    // Immediate reversal: the piece is still on its current square, so it simply turns around.
    s.events.push({ type: "reversed", piece: piece.id, cell: piece.cell });
    piece.heading = dir;
    piece.progress = 0;
    piece.buffered = null;
    piece.queued = null;
    piece.later = [];
    s.stats[player].commands++;
    return;
  }
  // Queue a turn (the current heading means "straight on" at that junction).
  const depth = s.rules.turnQueue ?? 1;
  if (depth >= 2 && piece.buffered !== null) {
    if (piece.queued !== null && depth > 2 && piece.later.length < depth - 2) {
      // A chain of turns: each command adds the turn for the junction after the last one given.
      piece.later.push(dir);
      s.stats[player].commands++;
      return;
    }
    // The queue is full (or two deep): the first slot is kept; a later command sets the last turn.
    if (piece.later.length > 0) {
      if (piece.later[piece.later.length - 1] !== dir) {
        piece.later[piece.later.length - 1] = dir;
        s.stats[player].commands++;
      }
      return;
    }
    if (piece.queued !== dir) {
      piece.queued = dir;
      s.stats[player].commands++;
    }
    return;
  }
  if (piece.buffered !== dir) {
    piece.buffered = dir;
    s.stats[player].commands++;
  }
}

const isResign = (c: Command): boolean => c.type === "resign";

function stopPiece(s: ArcadeState, piece: Piece): void {
  if (piece.heading !== null) s.events.push({ type: "stopped", piece: piece.id, cell: piece.cell });
  piece.heading = null;
  piece.progress = 0;
  piece.buffered = null;
  piece.queued = null;
  piece.later = [];
  piece.grace = 0;
  piece.chain = 0;
  s.stats[piece.owner].currentChain = longestChainNow(s, piece.owner);
}

function longestChainNow(s: ArcadeState, player: PlayerId): number {
  let best = 0;
  for (const pc of s.pieces) if (pc.owner === player && pc.chain > best) best = pc.chain;
  return best;
}

/**
 * Advance the simulation by exactly one fixed tick.
 * `inputs[p]` are the commands player p issued for this tick.
 * Mutates and returns `s`.
 */
export function stepMatch(s: ArcadeState, inputs: readonly [readonly Command[], readonly Command[]]): ArcadeState {
  if (s.result) return s;
  s.events = [];
  // 0. Terminal phase (canonical rules: resignation). Both players' inputs are read together, so a
  // simultaneous resignation is a draw rather than a win for whichever player is processed first.
  // A resignation consumes the tick: it is a step like any other, so replays reproduce it, and no
  // movement command in the same batch is applied after the match has been decided.
  const resigned = [inputs[0].some(isResign), inputs[1].some(isResign)] as const;
  if (resigned[0] || resigned[1]) {
    s.tick++;
    const winner: PlayerId | null = resigned[0] && resigned[1] ? null : resigned[0] ? 1 : 0;
    s.result = { winner, reason: "resignation", tick: s.tick, counts: [s.counts[0], s.counts[1]] };
    return s;
  }
  for (const p of [0, 1] as const) for (const cmd of inputs[p]) applyCommand(s, p, cmd);

  // 1. Advance timers and collect movement intents from a shared snapshot (spec 7.9).
  const intents = new Map<number, number>(); // piece index -> target cell
  s.pieces.forEach((pc, i) => {
    if (pc.heading === null && pc.grace > 0) {
      // Junction grace hold: no progress during the hold's ticks. On its last tick the piece takes the turn
      // given during the hold (moving from the next tick) or becomes an ordinary stopped piece.
      pc.grace--;
      if (pc.grace === 0 && pc.buffered !== null) {
        pc.heading = pc.buffered;
        pc.buffered = null;
        pc.progress = 0;
      }
      return;
    }
    if (pc.heading === null) return;
    pc.progress++;
    const target = pathStep(s.board, pc.cell, pc.heading);
    if (target < 0) {
      stopPiece(s, pc);
      return;
    }
    if (pc.progress < ticksToEnter(s, pc.owner, target)) return;
    intents.set(i, target);
  });

  // 2. Resolve conflicts symmetrically.
  const failed = new Set<number>();
  const occupant = new Map<number, number>();
  s.pieces.forEach((pc, i) => {
    occupant.set(pc.cell, i);
  });
  for (const [i, t] of intents) {
    for (const [j, u] of intents) {
      if (i === j) continue;
      if (t === u) failed.add(i); // simultaneous entry to the same square fails for both
      if (t === s.pieces[j]?.cell && u === s.pieces[i]?.cell) failed.add(i); // swaps fail for both
    }
  }
  // Entering an occupied square succeeds only if its occupant is itself successfully leaving.
  let changed = true;
  while (changed) {
    changed = false;
    for (const [i, t] of intents) {
      if (failed.has(i)) continue;
      const occ = occupant.get(t);
      if (occ !== undefined && (!intents.has(occ) || failed.has(occ))) {
        failed.add(i);
        changed = true;
      }
    }
  }

  // Guard zones are judged from where the pieces stand before this tick's moves, the same for both players.
  const guards: readonly [ReadonlySet<number>, ReadonlySet<number>] | null = s.rules.guardRadius
    ? [new Set(guardedCells(s, 0)), new Set(guardedCells(s, 1))]
    : null;

  // 3. Apply results. Under open trails, a piece entering the opponent's provisional trail cuts it; both
  // cuts are judged from the positions before this tick's claims, so simultaneous cuts are symmetric.
  if (s.rules.territory?.kind === "trail") {
    const cut = new Set<PlayerId>();
    for (const [i, target] of intents) {
      const owner = (s.pieces[i] as Piece).owner;
      if (!failed.has(i) && s.provisional[target] === 1 - owner) cut.add((1 - owner) as PlayerId);
    }
    for (const p of [0, 1] as const) if (cut.has(p)) loseTrail(s, p, s.rules.territory.lost);
  }
  for (const [i, target] of intents) {
    const pc = s.pieces[i] as Piece;
    const stats = s.stats[pc.owner];
    if (failed.has(i)) {
      s.events.push({ type: "blocked", piece: pc.id, cell: pc.cell, target });
      stats.collisions++;
      stopPiece(s, pc);
      continue;
    }
    const heading = pc.heading as Direction;
    pc.cell = target;
    pc.progress = 0;
    stats.traversals++;
    pc.chain++;
    stats.currentChain = longestChainNow(s, pc.owner);
    stats.longestChain = Math.max(stats.longestChain, pc.chain);
    enterSquare(s, pc.owner, target, guards?.[1 - pc.owner]);
    // Assisted sliding (spec 7.4).
    const queuedTurn = pc.buffered;
    const next = nextHeading(s.board, pc, heading, s.rules.junctionDefault);
    // A queued turn the junction could not take (nextHeading clears it without moving the queue up).
    if (queuedTurn !== null && pc.buffered === null && next !== queuedTurn && isJunctionFor(s.board, pc.cell, heading))
      s.events.push({ type: "skipped", piece: pc.id, cell: pc.cell, dir: queuedTurn });
    if (next === null) {
      const atJunction = exits(s.board, pc.cell).filter((d) => d !== opposite(heading)).length >= 2;
      stopPiece(s, pc);
      if (atJunction && (s.rules.junctionGraceTicks ?? 0) > 0) pc.grace = s.rules.junctionGraceTicks as number;
    } else pc.heading = next;
  }

  applyTerritory(s);
  if (s.rules.control) updateControl(s, s.rules.control);
  if (s.rules.scoring === "held") {
    s.held[0] += s.counts[0];
    s.held[1] += s.counts[1];
  }
  s.tick++;
  evaluateTerminal(s);
  return s;
}

/** A piece of `player` enters `cell`: claim it, and under open trails mark or bank the trail. */
function enterSquare(s: ArcadeState, player: PlayerId, cell: number, guarded?: ReadonlySet<number>): void {
  if (guarded?.has(cell) && s.owner[cell] === 1 - player) {
    s.events.push({ type: "shielded", cell, player }); // guard zone: the owner's piece protects it
    return;
  }
  if (s.rules.territory?.kind !== "trail") {
    claimSquare(s, player, cell);
    return;
  }
  if (s.owner[cell] === player) {
    // Back on a banked square of your own: the whole trail is safe.
    if (s.provisional[cell] !== player)
      for (let c = 0; c < s.provisional.length; c++) if (s.provisional[c] === player) s.provisional[c] = NEUTRAL;
    return;
  }
  const previous = s.owner[cell] as number;
  claimSquare(s, player, cell);
  if (s.owner[cell] === player) {
    s.provisional[cell] = player;
    s.prevOwner[cell] = previous;
  }
}

/** Set a cell's owner after a territory rule, keeping counts and per-cell state consistent. */
function setOwner(s: ArcadeState, cell: number, to: number): void {
  const from = s.owner[cell] as number;
  if (from === to) return;
  if (from !== NEUTRAL) s.counts[from as PlayerId]--;
  if (to !== NEUTRAL) s.counts[to as PlayerId]++;
  s.owner[cell] = to;
  s.claimedAt[cell] = s.tick;
  s.breach[cell] = NEUTRAL;
  s.provisional[cell] = NEUTRAL;
  s.cutAt[cell] = -1;
}

function loseTrail(s: ArcadeState, player: PlayerId, lost: "neutral" | "revert" | "cutter"): void {
  for (let c = 0; c < s.provisional.length; c++) {
    if (s.provisional[c] !== player) continue;
    const to = lost === "neutral" ? NEUTRAL : lost === "cutter" ? 1 - player : (s.prevOwner[c] as number);
    setOwner(s, c, to);
    s.events.push({ type: "cut", cell: c, player, to });
  }
}

/** Supply and enclosure, judged for both players from the same snapshot and then applied together. */
function applyTerritory(s: ArcadeState): void {
  const rule = s.rules.territory;
  if (rule === undefined || rule.kind === "trail") return;
  if (rule.kind === "supply") {
    const lose: [number, PlayerId][] = [];
    for (const p of [0, 1] as const) {
      const homes = homeSquares(s.board, p);
      const anchors = rule.anchor === "home" ? homes : [...homes, ...piecesOf(s, p).map((pc) => pc.cell)];
      const cut = new Set(unsuppliedCells(s.board, s.owner, p, anchors));
      for (let c = 0; c < s.owner.length; c++) {
        if (s.owner[c] !== p) continue;
        if (!cut.has(c)) s.cutAt[c] = -1;
        else {
          if (s.cutAt[c] === -1) s.cutAt[c] = s.tick;
          if (s.tick - (s.cutAt[c] as number) >= rule.delayTicks) lose.push([c, p]);
        }
      }
    }
    for (const [c, p] of lose) {
      setOwner(s, c, NEUTRAL);
      s.events.push({ type: "cut", cell: c, player: p, to: NEUTRAL });
    }
    return;
  }
  const gains = [0, 1].map((p) =>
    enclosedCells(
      s.board,
      s.owner,
      p,
      rule,
      piecesOf(s, (1 - p) as PlayerId).map((pc) => pc.cell),
    ),
  ) as [number[], number[]];
  const contested = new Set(gains[0].filter((c) => gains[1].includes(c)));
  for (const p of [0, 1] as const)
    for (const c of gains[p]) {
      if (contested.has(c)) continue;
      const previous = s.owner[c] as number;
      setOwner(s, c, p);
      s.events.push({ type: "enclosed", cell: c, player: p, previous });
    }
}

/** Cells within the ruleset's guard radius (path steps) of `player`'s piece, its own cell included; [] when off. */
export function guardedCells(s: ArcadeState, player: PlayerId): number[] {
  const r = s.rules.guardRadius ?? 0;
  if (r <= 0) return [];
  const inZone = new Array<boolean>(s.owner.length).fill(false);
  for (const pc of piecesOf(s, player)) {
    if (s.rules.guardWhileStopped && pc.heading !== null) continue;
    distancesFrom(s.board, pc.cell).forEach((x, c) => {
      if (x >= 0 && x <= r) inZone[c] = true;
    });
  }
  const out: number[] = [];
  inZone.forEach((z, c) => {
    if (z) out.push(c);
  });
  return out;
}

/** Ticks a piece of `player` needs to enter `target` (slower on enemy ground when enabled). */
export function ticksToEnter(s: ArcadeState, player: PlayerId, target: number): number {
  const o = s.owner[target] as number;
  const extra = o !== NEUTRAL && o !== player ? (s.rules.enemyExtraTicks ?? 0) : 0;
  return traversalTicksNow(s) + extra;
}

/** Ticks per square at the current plateau: the ramp's entry when the ruleset has one, else `traversalTicks`. */
export function traversalTicksNow(s: ArcadeState): number {
  const ramp = s.rules.plateauTraversalTicks;
  return ramp ? (ramp[plateau(s)] as number) : s.rules.traversalTicks;
}

export type SquareStatus =
  | "neutral"
  | "own"
  | "enemy"
  | "shielded"
  | "fortified"
  | "breached-by-me"
  | "breached-by-enemy";

/**
 * How a square looks to `player` under the active anti-snowball rules, now or (with `atTick`) at a later tick
 * if nothing else changes in between. Presentation and AI use this rather than re-deriving the rules.
 */
export function squareStatus(s: ArcadeState, player: PlayerId, cell: number, atTick = s.tick): SquareStatus {
  const o = s.owner[cell] as number;
  if (o === NEUTRAL) return "neutral";
  if (s.rules.control) {
    // Time-weighted control: "fortified" = it takes two or more passes; "breached" = the other side has some control.
    const damaged = (s.strength[cell] as number) < CONTROL_UNIT;
    if (o === player) return damaged ? "breached-by-enemy" : "own";
    if (controlPassesToTake(s, player, cell, atTick) >= 2) return "fortified";
    return damaged ? "breached-by-me" : "enemy";
  }
  if (o === player) return s.breach[cell] === NEUTRAL ? "own" : "breached-by-enemy";
  const age = atTick - (s.claimedAt[cell] as number);
  if (s.rules.shieldTicks !== undefined && age < s.rules.shieldTicks) return "shielded";
  if (s.breach[cell] === player) return "breached-by-me";
  if (s.rules.fortify && age >= s.rules.fortify.afterTicks) return "fortified";
  return "enemy";
}

/** Ticks of shield left on `cell` (0 when unshielded or shields are off). */
export function shieldTicksLeft(s: ArcadeState, cell: number): number {
  if (s.rules.shieldTicks === undefined || s.owner[cell] === NEUTRAL) return 0;
  return Math.max(0, (s.claimedAt[cell] as number) + s.rules.shieldTicks - s.tick);
}

/** Apply the effect of `player` entering `cell` (spec 7.5 plus experimental anti-snowball rules). */
function claimSquare(s: ArcadeState, player: PlayerId, cell: number): void {
  if (s.rules.control) {
    controlPass(s, s.rules.control, player, cell);
    return;
  }
  const previous = s.owner[cell] as number;
  if (previous === player) {
    if (s.breach[cell] !== NEUTRAL) {
      s.breach[cell] = NEUTRAL;
      s.events.push({ type: "repair", cell, player });
    }
    return;
  }
  if (
    previous !== NEUTRAL &&
    s.rules.territory?.kind === "supply" &&
    homeSquares(s.board, previous as PlayerId).includes(cell)
  ) {
    s.events.push({ type: "shielded", cell, player }); // supply lines: a home square cannot be taken
    return;
  }
  if (previous !== NEUTRAL) {
    const status = squareStatus(s, player, cell);
    if (status === "shielded") {
      s.events.push({ type: "shielded", cell, player });
      return;
    }
    if (status === "fortified") {
      s.breach[cell] = player;
      s.events.push({ type: "breach", cell, player });
      return;
    }
    s.counts[previous as PlayerId]--;
  }
  s.owner[cell] = player;
  s.claimedAt[cell] = s.tick;
  s.breach[cell] = NEUTRAL;
  s.cutAt[cell] = -1;
  s.counts[player]++;
  s.events.push({ type: "claim", cell, player, previous });
}

/**
 * Decide how a piece continues after entering a square:
 * - at a junction, take the buffered turn if it is a legal exit; otherwise stop for a decision
 *   ("stop" rules) or carry straight on when possible ("straight" rules);
 * - in corridors and forced corners, keep following the path (the buffer is kept for later);
 * - at dead ends, stop.
 */
/** True where a piece arriving with `heading` has two or more onward exits (a decision point). */
function isJunctionFor(b: Board, cell: number, heading: Direction): boolean {
  return exits(b, cell).filter((d) => d !== opposite(heading)).length >= 2;
}

function nextHeading(b: Board, pc: Piece, heading: Direction, junctionDefault: JunctionDefault): Direction | null {
  const back = opposite(heading);
  const onward = exits(b, pc.cell).filter((d) => d !== back);
  if (onward.length >= 2) {
    const buffered = pc.buffered;
    pc.buffered = null;
    if (buffered !== null && onward.includes(buffered)) {
      pc.buffered = pc.queued; // the next queued turn moves up
      pc.queued = pc.later.shift() ?? null;
      return buffered;
    }
    pc.queued = null;
    pc.later = [];
    return junctionDefault === "straight" && onward.includes(heading) ? heading : null;
  }
  return autoContinue(b, pc.cell, heading);
}

function evaluateTerminal(s: ArcadeState): void {
  const { rules } = s;
  // Both players can only qualify at once under a malformed ruleset (rejected by createMatch); treat
  // it as no leader rather than favouring player 0.
  const q0 = s.counts[0] >= rules.dominanceCells;
  const q1 = s.counts[1] >= rules.dominanceCells;
  const leader: PlayerId | null = q0 === q1 ? null : q0 ? 0 : 1;
  if (leader === null) s.dominance = { player: null, ticks: 0 };
  else if (s.dominance.player === leader) s.dominance.ticks++;
  else s.dominance = { player: leader, ticks: 1 };

  if (s.dominance.player !== null && s.dominance.ticks >= rules.dominanceTicks) {
    s.result = { winner: s.dominance.player, reason: "dominance", tick: s.tick, counts: [...s.counts] };
    return;
  }
  if (s.durationTicks !== null && s.tick >= s.durationTicks) {
    const [a, b] = rules.scoring === "held" ? s.held : s.counts;
    s.result = { winner: a === b ? null : a > b ? 0 : 1, reason: "time", tick: s.tick, counts: [a, b] };
  }
}

/**
 * Canonical serialization of every consequential piece of match state: ruleset identity and
 * parameters, board topology, tick, ownership, pieces, counts, statistics, dominance and result.
 * Two states with the same canonical form behave identically from here on and have identical
 * histories as far as any rule or statistic can tell.
 */
export function canonicalState(s: ArcadeState): string {
  const r = s.rules;
  const rules = [
    r.id,
    r.version,
    r.junctionDefault,
    r.tickMs,
    r.traversalTicks,
    s.durationTicks ?? "untimed", // the match's limit (the ruleset default unless the match chose another)
    r.dominanceCells,
    r.dominanceTicks,
    r.plateauThresholds.join(","),
    r.fortify ? `f${r.fortify.afterTicks}` : "-",
    r.shieldTicks ?? 0,
    r.enemyExtraTicks ?? 0,
    r.junctionGraceTicks ?? 0,
    r.turnQueue ?? 1,
    // Appended only when present, so canonical states (and pinned replays) of rulesets without a ramp are unchanged.
    ...(r.plateauTraversalTicks ? [`ramp${r.plateauTraversalTicks.join(",")}`] : []),
    ...(r.timedPlateaus ? [`timed${r.timedPlateaus.count},${r.timedPlateaus.untimedTicks}`] : []),
    ...(r.territory ? [`terr${JSON.stringify(r.territory)}`] : []),
    ...(r.guardRadius ? [`guard${r.guardRadius}${r.guardWhileStopped ? "still" : ""}`] : []),
    ...(r.scoring === "held" ? [`held${s.held[0]},${s.held[1]}`] : []),
    ...(r.control ? [`ctl${JSON.stringify(r.control)}`] : []),
    ...(r.panels !== undefined ? [`panels${r.panels}`] : []),
  ].join("/");
  const field =
    s.board.panelWidth !== undefined
      ? `:pw${s.board.panelWidth}:${(s.board.panelStarts ?? []).map((pair) => pair.join(",")).join("|")}`
      : "";
  const board = `${s.board.width}x${s.board.height}:${s.board.masks.map((m) => m.toString(16)).join("")}:${s.board.starts.join(",")}${field}`;
  const pcs = s.pieces.map(
    (p) =>
      `${p.id}.${p.owner}.${p.cell}.${p.heading ?? 0}.${p.progress}.${p.buffered ?? 0}.${p.queued ?? 0}.${p.grace}` +
      // A chain of turns exists only under turnQueue 3 or 4, so pinned replays of other rulesets are unchanged.
      ((s.rules.turnQueue ?? 1) > 2 ? `.L${p.later.join("")}` : "") +
      // On one panel a piece's chain is its player's currentChain (already below), so it is added only on a field.
      (s.board.panelWidth !== undefined ? `.${p.chain}` : ""),
  );
  const st = s.stats.map((x) => `${x.traversals}.${x.commands}.${x.currentChain}.${x.longestChain}.${x.collisions}`);
  const res = s.result
    ? `${s.result.winner ?? "draw"}/${s.result.reason}/${s.result.tick}/${s.result.counts.join(",")}`
    : "live";
  return [
    rules,
    board,
    `t${s.tick}`,
    s.owner.map((o) => o + 1).join(""),
    s.claimedAt.join(","),
    s.breach.map((b) => b + 1).join(""),
    s.counts.join(","),
    pcs.join("|"),
    st.join("|"),
    `${s.dominance.player ?? "-"}${s.dominance.ticks}`,
    res,
    // Territory-rule state, only for rulesets that use it (keeps other canonical states unchanged).
    ...(s.rules.territory
      ? [`${s.provisional.map((p) => p + 1).join("")}.${s.prevOwner.map((p) => p + 1).join("")}.${s.cutAt.join(",")}`]
      : []),
    ...(s.rules.control ? [s.strength.join(",")] : []),
  ].join(";");
}

/**
 * Fingerprint of `canonicalState` for determinism and replay checks: tick plus a 64-bit FNV-1a digest.
 * This detects divergence; it is not a cryptographic integrity mechanism.
 */
export function stateHash(s: ArcadeState): string {
  return `${s.tick}:${fnv1a64(canonicalState(s))}`;
}

function fnv1a64(text: string): string {
  // Two independent 32-bit FNV-1a lanes (different offsets) for a 64-bit digest without BigInt.
  let a = 0x811c9dc5;
  let b = 0x01000193 ^ 0x5bd1e995;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193) >>> 0;
    b = Math.imul(b ^ c, 0x01000193) >>> 0;
    b = (b ^ (b >>> 15)) >>> 0;
  }
  return a.toString(16).padStart(8, "0") + b.toString(16).padStart(8, "0");
}

/**
 * Time-weighted control (decision 0026): one pass of strength in fixed point, so the simulation stays in exact
 * integer arithmetic.
 */
export const CONTROL_UNIT = 1000;

function controlProblems(rules: ArcadeRules): string[] {
  const c = rules.control as ControlRule;
  const out: string[] = [];
  const pos = (x: number | undefined) => x !== undefined && Number.isFinite(x) && x > 0;
  if (!(Number.isInteger(c.cap) && c.cap >= 1 && c.cap <= 8)) out.push("control.cap must be an integer from 1 to 8");
  if (!pos(c.fadePerSecond)) out.push("control.fadePerSecond must be positive");
  if (c.holdPerSecond !== undefined && !(pos(c.holdPerSecond) && pos(c.holdCap) && (c.holdCap as number) <= c.cap))
    out.push("control.holdPerSecond needs a positive holdCap up to cap");
  if (
    c.presencePerSecond !== undefined &&
    !(pos(c.presencePerSecond) && Number.isInteger(c.presenceRadius) && (c.presenceRadius as number) >= 0)
  )
    out.push("control.presencePerSecond needs a non-negative integer presenceRadius");
  if (rules.fortify || rules.shieldTicks || rules.territory || rules.guardRadius)
    out.push("control cannot be combined with fortify, shields, territory rules or guard zones");
  if ((rules.panels ?? 1) !== 1) out.push("control is only tested on one panel");
  return out;
}

/** A rate in passes per second as fixed-point strength per tick. */
const perTick = (perSecond: number | undefined, tickMs: number): number =>
  perSecond === undefined ? 0 : Math.round((CONTROL_UNIT * perSecond * tickMs) / 1000);

/** The strength a square drifts to with nothing else happening (fixed point), and how fast it climbs there. */
export function controlRest(c: ControlRule): { level: number; risePerSecond: number } {
  return c.holdPerSecond !== undefined
    ? { level: Math.round((c.holdCap as number) * CONTROL_UNIT), risePerSecond: c.holdPerSecond }
    : { level: CONTROL_UNIT, risePerSecond: c.fadePerSecond };
}

/** A piece of `player` enters `cell`: a lock on its own square, one pass of damage on the opponent's. */
function controlPass(s: ArcadeState, c: ControlRule, player: PlayerId, cell: number): void {
  const previous = s.owner[cell] as number;
  const m = s.strength[cell] as number;
  if (previous === player) {
    s.strength[cell] = Math.min(c.cap * CONTROL_UNIT, m + CONTROL_UNIT);
    if (m < CONTROL_UNIT) s.events.push({ type: "repair", cell, player });
    return;
  }
  if (previous !== NEUTRAL && m > CONTROL_UNIT) {
    s.strength[cell] = m - CONTROL_UNIT;
    s.events.push({ type: "breach", cell, player });
    return;
  }
  if (previous !== NEUTRAL) s.counts[previous as PlayerId]--;
  s.owner[cell] = player;
  s.strength[cell] = CONTROL_UNIT;
  s.claimedAt[cell] = s.tick;
  s.counts[player]++;
  s.events.push({ type: "claim", cell, player, previous });
}

/** End of tick: every owned square drifts toward rest, then presence builds squares near each piece. */
function updateControl(s: ArcadeState, c: ControlRule): void {
  const rest = controlRest(c);
  const fall = perTick(c.fadePerSecond, s.rules.tickMs);
  const rise = perTick(rest.risePerSecond, s.rules.tickMs);
  for (let i = 0; i < s.strength.length; i++) {
    if (s.owner[i] === NEUTRAL) continue;
    const m = s.strength[i] as number;
    if (m > rest.level) s.strength[i] = Math.max(rest.level, m - fall);
    else if (m < rest.level) s.strength[i] = Math.min(rest.level, m + rise);
  }
  const presence = perTick(c.presencePerSecond, s.rules.tickMs);
  if (presence > 0) {
    const cap = c.cap * CONTROL_UNIT;
    const r = c.presenceRadius ?? 0;
    // Both pieces' squares are disjoint (each only builds its own), so the order of players cannot matter.
    for (const p of [0, 1] as const)
      for (const i of cellsWithin(s.board, pieceOf(s, p).cell, r)) {
        if (s.owner[i] !== p) continue;
        s.strength[i] = Math.min(cap, (s.strength[i] as number) + presence);
      }
  }
}

/** A square's strength in passes (0 when neutral or when control rules are off). */
export function controlStrength(s: ArcadeState, cell: number): number {
  return (s.strength[cell] as number) / CONTROL_UNIT;
}

/**
 * Passes in a row `player` needs to own `cell` (0 if it already does), judged at `atTick` if only the drift toward
 * rest happens in between (an estimate for planning: presence is ignored). 1 under rules without time-weighted control.
 */
export function controlPassesToTake(s: ArcadeState, player: PlayerId, cell: number, atTick = s.tick): number {
  const o = s.owner[cell] as number;
  if (o === player) return 0;
  const c = s.rules.control;
  if (!c || o === NEUTRAL) return 1;
  const rest = controlRest(c);
  const dt = Math.max(0, atTick - s.tick);
  const m = s.strength[cell] as number;
  const later =
    m > rest.level
      ? Math.max(rest.level, m - dt * perTick(c.fadePerSecond, s.rules.tickMs))
      : Math.min(rest.level, m + dt * perTick(rest.risePerSecond, s.rules.tickMs));
  return Math.max(1, Math.ceil(later / CONTROL_UNIT));
}

/** Cells within `r` path steps of `from` (itself included), by breadth-first search cut off at `r`. */
function cellsWithin(b: Board, from: number, r: number): number[] {
  const seen = [from];
  let frontier = [from];
  for (let k = 0; k < r; k++) {
    const next: number[] = [];
    for (const c of frontier)
      for (const d of exits(b, c)) {
        const n = pathStep(b, c, d);
        if (n >= 0 && !seen.includes(n)) {
          seen.push(n);
          next.push(n);
        }
      }
    frontier = next;
  }
  return seen;
}
