import {
  type ArcadeState,
  type Direction,
  directionBetween,
  exits,
  opposite,
  type Piece,
  type PlayerId,
  pieceOf,
  slidePath,
} from "@valen/engine";

/** Where a turn the player has already given will be tried, and whether that square can take it. */
export interface TurnPreview {
  /** The junction (or dead end) where the turn will be tried. */
  readonly site: number;
  readonly dir: Direction;
  /** False when the site has no onward path that way, so the turn is not taken there. */
  readonly ok: boolean;
  /**
   * When the turn is not taken: the way the piece goes instead (straight on under keep-straight junction rules, if
   * that path exists), or null when it stops there (canonical rules, "Movement and assisted sliding").
   */
  readonly instead: Direction | null;
}

/**
 * The turns a piece is carrying, placed on the squares where they will be tried: the buffered turn at the next
 * junction ahead (following corridors and forced corners, which keep it), and under a two-turn queue the second turn
 * at the junction after that. Display only: it reads authoritative state and decides nothing.
 */
export function turnPreviews(s: ArcadeState, player: PlayerId): TurnPreview[] {
  return turnPreviewsFor(s, pieceOf(s, player));
}

/** The same for one piece (two-panel mode: each of your pieces carries its own turns). */
export function turnPreviewsFor(s: ArcadeState, pc: Piece): TurnPreview[] {
  if (pc.buffered === null || s.result) return [];
  const out: TurnPreview[] = [];
  let site: number;
  let onward: Direction[];
  let arriving: Direction | null = null;
  if (pc.heading === null) {
    // Holding at a junction (grace rules): the turn is tried right here.
    site = pc.cell;
    onward = exits(s.board, site);
  } else {
    const path = slidePath(s.board, pc.cell, pc.heading);
    const end = path[path.length - 1];
    if (end === undefined) return [];
    site = end;
    arriving = directionBetween(s.board, path.length >= 2 ? (path[path.length - 2] as number) : pc.cell, end);
    onward = exits(s.board, site).filter((d) => arriving === null || d !== opposite(arriving));
  }
  const ok = onward.includes(pc.buffered);
  const straightOn = s.rules.junctionDefault === "straight" && arriving !== null && onward.includes(arriving);
  out.push({ site, dir: pc.buffered, ok, instead: ok || !straightOn ? null : arriving });
  if (ok && pc.queued !== null) {
    const path = slidePath(s.board, site, pc.buffered);
    const end = path[path.length - 1];
    if (end !== undefined) {
      const arriving = directionBetween(s.board, path.length >= 2 ? (path[path.length - 2] as number) : site, end);
      const next = exits(s.board, end).filter((d) => arriving === null || d !== opposite(arriving));
      const ok2 = next.includes(pc.queued);
      const straight2 = s.rules.junctionDefault === "straight" && arriving !== null && next.includes(arriving);
      out.push({ site: end, dir: pc.queued, ok: ok2, instead: ok2 || !straight2 ? null : arriving });
    }
  }
  return out;
}
