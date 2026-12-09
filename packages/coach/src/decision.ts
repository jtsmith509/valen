import { type ArcadeState, type PlayerId, pieceOf, slidePath } from "@valen/engine";

/**
 * Where `player`'s piece will next have to decide: the junction or stop ahead while sliding (-1 when stopped).
 * A change in it while sliding is a fresh input moment: a turn for that junction can be given in advance.
 */
export function nextSite(s: ArcadeState, player: PlayerId = 0): number {
  const me = pieceOf(s, player);
  if (me.heading === null) return -1;
  return slidePath(s.board, me.cell, me.heading).at(-1) ?? me.cell;
}

/**
 * Whether `player` should be asked for a decision now, given where its piece was heading on the tick before:
 * - it is stopped (no grace hold), or a grace hold has just begun (a turn given now is taken when it ends);
 * - it is sliding toward a junction or stop it was not heading for a tick ago: just after starting from a stop,
 *   passing a junction, or taking a turn. This is the earliest tick a turn for that junction can be given.
 */
export function isDecisionPoint(s: ArcadeState, previousSite?: number, player: PlayerId = 0): boolean {
  if (s.result) return true;
  const me = pieceOf(s, player);
  if (me.heading === null) return me.grace === 0 || me.grace === (s.rules.junctionGraceTicks ?? 0);
  return previousSite !== undefined && nextSite(s, player) !== previousSite;
}
