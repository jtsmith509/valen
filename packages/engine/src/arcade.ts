import { autoContinue, type Board, cellCount, exits, step as pathStep } from "./board.js";
import { type Direction, opposite } from "./directions.js";
import { type ArcadeRules, type JunctionDefault, plateauIndex } from "./rules.js";

/** 0 = Cyan, 1 = Amber. */
export type PlayerId = 0 | 1;
export const NEUTRAL = -1;
export const PLAYER_NAMES = ["Cyan", "Amber"] as const;

export type Command =
  | { readonly type: "move"; readonly dir: Direction }
  | { readonly type: "stop" }
  | { readonly type: "resign" };

export interface Piece {
  readonly id: number;
  readonly owner: PlayerId;
  cell: number;
  /** Current travel direction, null when stopped. */
  heading: Direction | null;
  /** Ticks accumulated toward entering the next square. */
  progress: number;
  /** Buffered turn to take at the next decision point (spec 7.4). */
  buffered: Direction | null;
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
  | { readonly type: "stopped"; readonly piece: number; readonly cell: number };

export interface MatchResult {
  readonly winner: PlayerId | null;
  readonly reason: "dominance" | "time" | "resignation";
  readonly tick: number;
  readonly counts: readonly [number, number];
}

export interface ArcadeState {
  readonly rules: ArcadeRules;
  readonly board: Board;
  tick: number;
  /** Territorial owner per cell: NEUTRAL, 0 or 1. Ownership is separate from occupancy (spec 7.5). */
  owner: number[];
  counts: [number, number];
  pieces: Piece[];
  stats: [PlayerStats, PlayerStats];
  dominance: { player: PlayerId | null; ticks: number };
  result: MatchResult | null;
  /** Events produced by the most recent tick (for presentation only). */
  events: GameEvent[];
}

const emptyStats = (): PlayerStats => ({ traversals: 0, commands: 0, currentChain: 0, longestChain: 0, collisions: 0 });

export function createMatch(rules: ArcadeRules, board: Board): ArcadeState {
  const owner = new Array<number>(cellCount(board)).fill(NEUTRAL);
  const [s0, s1] = board.starts;
  owner[s0] = 0;
  owner[s1] = 1;
  return {
    rules,
    board,
    tick: 0,
    owner,
    counts: [1, 1],
    pieces: [
      { id: 0, owner: 0, cell: s0, heading: null, progress: 0, buffered: null },
      { id: 1, owner: 1, cell: s1, heading: null, progress: 0, buffered: null },
    ],
    stats: [emptyStats(), emptyStats()],
    dominance: { player: null, ticks: 0 },
    result: null,
    events: [],
  };
}

export function cloneState(s: ArcadeState): ArcadeState {
  return {
    ...s,
    owner: [...s.owner],
    counts: [s.counts[0], s.counts[1]],
    pieces: s.pieces.map((p) => ({ ...p })),
    stats: [{ ...s.stats[0] }, { ...s.stats[1] }],
    dominance: { ...s.dominance },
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
  return plateauIndex(s.rules, combinedTraversals(s));
}

export function remainingTicks(s: ArcadeState): number | null {
  return s.rules.durationTicks === null ? null : Math.max(0, s.rules.durationTicks - s.tick);
}

/** The single active piece a player controls (Milestone 1 has one piece per player). */
export function pieceOf(s: ArcadeState, p: PlayerId): Piece {
  return s.pieces.find((pc) => pc.owner === p) as Piece;
}

/**
 * Apply one command for one player. Commands only ever touch the issuing player's own piece, so the
 * order in which the two players' commands are applied within a tick cannot matter.
 * Illegal commands are ignored and do not mutate state.
 */
function applyCommand(s: ArcadeState, player: PlayerId, cmd: Command): void {
  if (cmd.type === "resign") {
    if (!s.result) {
      s.result = { winner: (1 - player) as PlayerId, reason: "resignation", tick: s.tick, counts: [...s.counts] };
    }
    return;
  }
  const piece = pieceOf(s, player);
  if (cmd.type === "stop") {
    if (piece.heading !== null || piece.buffered !== null) s.stats[player].commands++;
    stopPiece(s, piece);
    return;
  }
  const dir = cmd.dir;
  if (piece.heading === null) {
    if (pathStep(s.board, piece.cell, dir) < 0) return; // no path that way
    piece.heading = dir;
    piece.progress = 0;
    piece.buffered = null;
    s.stats[player].commands++;
    return;
  }
  if (dir === piece.heading) {
    // "Keep going straight at the next junction."
    if (piece.buffered !== dir) {
      piece.buffered = dir;
      s.stats[player].commands++;
    }
    return;
  }
  if (dir === opposite(piece.heading)) {
    // Immediate reversal: the piece is still on its current square, so it simply turns around.
    piece.heading = dir;
    piece.progress = 0;
    piece.buffered = null;
    s.stats[player].commands++;
    return;
  }
  if (piece.buffered !== dir) {
    piece.buffered = dir;
    s.stats[player].commands++;
  }
}

function stopPiece(s: ArcadeState, piece: Piece): void {
  if (piece.heading !== null) s.events.push({ type: "stopped", piece: piece.id, cell: piece.cell });
  piece.heading = null;
  piece.progress = 0;
  piece.buffered = null;
  s.stats[piece.owner].currentChain = 0;
}

/**
 * Advance the simulation by exactly one fixed tick.
 * `inputs[p]` are the commands player p issued for this tick.
 * Mutates and returns `s`.
 */
export function stepMatch(s: ArcadeState, inputs: readonly [readonly Command[], readonly Command[]]): ArcadeState {
  if (s.result) return s;
  s.events = [];
  for (const p of [0, 1] as const) for (const cmd of inputs[p]) applyCommand(s, p, cmd);
  if (s.result) return s;

  // 1. Advance timers and collect movement intents from a shared snapshot (spec 7.9).
  const intents = new Map<number, number>(); // piece index -> target cell
  s.pieces.forEach((pc, i) => {
    if (pc.heading === null) return;
    pc.progress++;
    if (pc.progress < s.rules.traversalTicks) return;
    const target = pathStep(s.board, pc.cell, pc.heading);
    if (target >= 0) intents.set(i, target);
    else stopPiece(s, pc);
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

  // 3. Apply results.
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
    stats.currentChain++;
    stats.longestChain = Math.max(stats.longestChain, stats.currentChain);
    const previous = s.owner[target] as number;
    if (previous !== pc.owner) {
      s.owner[target] = pc.owner;
      s.counts[pc.owner]++;
      if (previous !== NEUTRAL) s.counts[previous as PlayerId]--;
      s.events.push({ type: "claim", cell: target, player: pc.owner, previous });
    }
    // Assisted sliding (spec 7.4).
    const next = nextHeading(s.board, pc, heading, s.rules.junctionDefault);
    if (next === null) stopPiece(s, pc);
    else pc.heading = next;
  }

  s.tick++;
  evaluateTerminal(s);
  return s;
}

/**
 * Decide how a piece continues after entering a square:
 * - at a junction, take the buffered turn if it is a legal exit; otherwise stop for a decision
 *   ("stop" rules) or carry straight on when possible ("straight" rules);
 * - in corridors and forced corners, keep following the path (the buffer is kept for later);
 * - at dead ends, stop.
 */
function nextHeading(b: Board, pc: Piece, heading: Direction, junctionDefault: JunctionDefault): Direction | null {
  const back = opposite(heading);
  const onward = exits(b, pc.cell).filter((d) => d !== back);
  if (onward.length >= 2) {
    const buffered = pc.buffered;
    pc.buffered = null;
    if (buffered !== null && onward.includes(buffered)) return buffered;
    return junctionDefault === "straight" && onward.includes(heading) ? heading : null;
  }
  return autoContinue(b, pc.cell, heading);
}

function evaluateTerminal(s: ArcadeState): void {
  const { rules } = s;
  const leader: PlayerId | null =
    s.counts[0] >= rules.dominanceCells ? 0 : s.counts[1] >= rules.dominanceCells ? 1 : null;
  if (leader === null) s.dominance = { player: null, ticks: 0 };
  else if (s.dominance.player === leader) s.dominance.ticks++;
  else s.dominance = { player: leader, ticks: 1 };

  if (s.dominance.player !== null && s.dominance.ticks >= rules.dominanceTicks) {
    s.result = { winner: s.dominance.player, reason: "dominance", tick: s.tick, counts: [...s.counts] };
    return;
  }
  if (rules.durationTicks !== null && s.tick >= rules.durationTicks) {
    const [a, b] = s.counts;
    s.result = { winner: a === b ? null : a > b ? 0 : 1, reason: "time", tick: s.tick, counts: [a, b] };
  }
}

/** Compact fingerprint of all rule-relevant state, for determinism and replay checks. */
export function stateHash(s: ArcadeState): string {
  const pcs = s.pieces.map((p) => `${p.cell}.${p.heading ?? 0}.${p.progress}.${p.buffered ?? 0}`).join("|");
  return `${s.tick}:${s.owner.map((o) => o + 1).join("")}:${pcs}:${s.dominance.player ?? "-"}${s.dominance.ticks}:${
    s.result ? `${s.result.winner}/${s.result.reason}` : "live"
  }`;
}
