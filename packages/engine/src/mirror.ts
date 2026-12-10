import type { ArcadeState, PlayerId } from "./arcade.js";
import { cloneState, NEUTRAL } from "./arcade.js";
import { rotateCell180 } from "./board.js";
import { type Direction, opposite } from "./directions.js";

/**
 * The same match seen from the other side: players swapped and each panel rotated 180 degrees in place.
 * Only meaningful on a 180-degree symmetric board whose start squares map onto each other, which is
 * what the generator produces. Used by fairness tests: a fair engine and a fair AI give
 * `mirrorState(play(x)) === play(mirror(x))`.
 */
export function mirrorState(s: ArcadeState): ArcadeState {
  const b = s.board;
  const rot = (c: number) => rotateCell180(b, c);
  const rotD = (d: Direction | null) => (d === null ? null : opposite(d));
  const swap = (p: PlayerId | null): PlayerId | null => (p === null ? null : ((1 - p) as PlayerId));
  const m = cloneState(s);
  m.owner = s.owner.map((_, c) => {
    const o = s.owner[rot(c)] as number;
    return o === NEUTRAL ? NEUTRAL : 1 - o;
  });
  m.counts = [s.counts[1], s.counts[0]];
  m.held = [s.held[1], s.held[0]];
  m.claimedAt = s.claimedAt.map((_, c) => s.claimedAt[rot(c)] as number);
  m.breach = s.breach.map((_, c) => {
    const o = s.breach[rot(c)] as number;
    return o === NEUTRAL ? NEUTRAL : 1 - o;
  });
  const swapCell = (xs: readonly number[]) =>
    xs.map((_, c) => {
      const o = xs[rot(c)] as number;
      return o === NEUTRAL ? NEUTRAL : 1 - o;
    });
  m.provisional = swapCell(s.provisional);
  m.prevOwner = swapCell(s.prevOwner);
  m.strength = s.strength.map((_, c) => s.strength[rot(c)] as number);
  m.cutAt = s.cutAt.map((_, c) => s.cutAt[rot(c)] as number);
  // Each piece takes the place of its opposite number on the same panel (id ^ 1).
  m.pieces = s.pieces.map((_, i) => {
    const src = s.pieces[i ^ 1] as ArcadeState["pieces"][number];
    return {
      id: i,
      owner: (i & 1) as PlayerId,
      cell: rot(src.cell),
      heading: rotD(src.heading),
      progress: src.progress,
      buffered: rotD(src.buffered),
      queued: rotD(src.queued),
      later: src.later.map((d) => rotD(d) as Direction),
      grace: src.grace,
      chain: src.chain,
    };
  });
  m.stats = [{ ...s.stats[1] }, { ...s.stats[0] }];
  m.dominance = { player: swap(s.dominance.player), ticks: s.dominance.ticks };
  m.result = s.result
    ? { ...s.result, winner: swap(s.result.winner), counts: [s.result.counts[1], s.result.counts[0]] }
    : null;
  return m;
}
