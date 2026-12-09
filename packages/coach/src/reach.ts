import { type ArcadeState, exits, type PlayerId, pieceOf, step, ticksToEnter, traversalTicksNow } from "@valen/engine";

/**
 * Ticks until `player`'s piece could enter each cell, if it took the fastest route and nothing blocked it (its own
 * cell is 0). Progress already made toward the square ahead counts; a reversal (which resets progress) is always
 * available. Turn timing at junctions is ignored: this is where the piece *could* be, not where it will be.
 */
export function reachTicks(s: ArcadeState, player: PlayerId): number[] {
  const piece = pieceOf(s, player);
  const n = s.owner.length;
  const dist = new Array<number>(n).fill(Number.POSITIVE_INFINITY);
  const done = new Array<boolean>(n).fill(false);
  dist[piece.cell] = 0;
  if (piece.heading !== null) {
    const ahead = step(s.board, piece.cell, piece.heading);
    if (ahead >= 0) dist[ahead] = Math.max(0, ticksToEnter(s, player, ahead) - piece.progress);
  }
  for (;;) {
    let c = -1;
    for (let i = 0; i < n; i++) if (!done[i] && (c < 0 || (dist[i] as number) < (dist[c] as number))) c = i;
    if (c < 0 || dist[c] === Number.POSITIVE_INFINITY) break;
    done[c] = true;
    for (const d of exits(s.board, c)) {
      const nb = step(s.board, c, d);
      const t = (dist[c] as number) + ticksToEnter(s, player, nb);
      if (t < (dist[nb] as number)) dist[nb] = t;
    }
  }
  return dist;
}

export type ReachOwner = PlayerId | "contested";

/** Who gets to each square first. Contested: the two arrival times differ by less than one square's time. */
export function reachMap(s: ArcadeState): ReachOwner[] {
  const a = reachTicks(s, 0);
  const b = reachTicks(s, 1);
  const square = traversalTicksNow(s);
  return a.map((ta, c) => {
    const tb = b[c] as number;
    if (Math.abs(ta - tb) < square) return "contested";
    return ta < tb ? 0 : 1;
  });
}

const other = (p: PlayerId): PlayerId => (1 - p) as PlayerId;

/** Squares `player` owns that the opponent's piece can reach strictly first. */
export function exposed(s: ArcadeState, player: PlayerId): number[] {
  const mine = reachTicks(s, player);
  const theirs = reachTicks(s, other(player));
  const out: number[] = [];
  s.owner.forEach((o, c) => {
    if (o === player && (theirs[c] as number) < (mine[c] as number)) out.push(c);
  });
  return out;
}

/** Opponent squares `player`'s piece can reach strictly first. */
export function targets(s: ArcadeState, player: PlayerId): number[] {
  return exposed(s, other(player));
}
