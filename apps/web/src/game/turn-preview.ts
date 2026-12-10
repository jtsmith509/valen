import {
  type ArcadeState,
  type Direction,
  directionBetween,
  exits,
  opposite,
  type PlayerId,
  pieceOf,
  slidePath,
} from "@valen/engine";

/** Where a turn the player has already given will be tried, and whether that square can take it. */
export interface TurnPreview {
  /** The junction (or dead end) where the turn will be tried. */
  readonly site: number;
  readonly dir: Direction;
  /** False when the site has no onward path that way: the piece will stop there instead (canonical rules). */
  readonly ok: boolean;
}

/**
 * The turns a piece is carrying, placed on the squares where they will be tried: the buffered turn at the next
 * junction ahead (following corridors and forced corners, which keep it), and under a two-turn queue the second turn
 * at the junction after that. Display only: it reads authoritative state and decides nothing.
 */
export function turnPreviews(s: ArcadeState, player: PlayerId): TurnPreview[] {
  const pc = pieceOf(s, player);
  if (pc.buffered === null || s.result) return [];
  const out: TurnPreview[] = [];
  let site: number;
  let onward: Direction[];
  if (pc.heading === null) {
    // Holding at a junction (grace rules): the turn is tried right here.
    site = pc.cell;
    onward = exits(s.board, site);
  } else {
    const path = slidePath(s.board, pc.cell, pc.heading);
    const end = path[path.length - 1];
    if (end === undefined) return [];
    site = end;
    const arriving = directionBetween(s.board, path.length >= 2 ? (path[path.length - 2] as number) : pc.cell, end);
    onward = exits(s.board, site).filter((d) => arriving === null || d !== opposite(arriving));
  }
  const ok = onward.includes(pc.buffered);
  out.push({ site, dir: pc.buffered, ok });
  if (ok && pc.queued !== null) {
    const path = slidePath(s.board, site, pc.buffered);
    const end = path[path.length - 1];
    if (end !== undefined) {
      const arriving = directionBetween(s.board, path.length >= 2 ? (path[path.length - 2] as number) : site, end);
      const next = exits(s.board, end).filter((d) => arriving === null || d !== opposite(arriving));
      out.push({ site: end, dir: pc.queued, ok: next.includes(pc.queued) });
    }
  }
  return out;
}
