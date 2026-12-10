import { type ArcadeState, type Piece, pieceInSlot } from "@valen/engine";
import type { LeftKeys } from "./left-hand.js";

/**
 * The handoff drill (Codex playthrough, 2026-12-10, rank 3): two panels are fun "when I can send one piece down a
 * route and turn my attention to the other". The drill teaches exactly that, one step at a time, in a practice match
 * against an idle Amber: queue turns on one board, steer the other while they run, then swap. Each step is checked
 * from the match state, so any input method (keys, touch, mouse, gamepad) can complete it.
 */
export interface HandoffStep {
  readonly text: string;
  /** True once the step is done; `start` is the queues as they were when the step began (see `queueKeys`). */
  readonly done: (s: ArcadeState, start: QueueKeys) => boolean;
}

/** Each of your pieces' queued turns as text, so a step can require a fresh input rather than an old queue. */
export interface QueueKeys {
  readonly left: string;
  readonly right: string;
}
const key = (pc: Piece | undefined) => (pc ? `${pc.buffered}|${pc.queued}|${pc.later.join(",")}` : "");
export function queueKeys(s: ArcadeState): QueueKeys {
  return { left: key(left(s)), right: key(right(s)) };
}

/** Turns a piece is carrying, the next junction's first. */
export function queuedTurns(pc: Pick<Piece, "buffered" | "queued" | "later">): number {
  return (pc.buffered !== null ? 1 : 0) + (pc.queued !== null ? 1 : 0) + pc.later.length;
}

const left = (s: ArcadeState) => pieceInSlot(s, 0, 0);
const right = (s: ArcadeState) => pieceInSlot(s, 0, 1);
const moving = (pc: Piece | undefined): pc is Piece => pc !== undefined && pc.heading !== null;

/** The rules the drill uses: two panels, slower, keep going at junctions, four-turn chains. */
export const HANDOFF_RULES = "duo-chain@0.1.0";
export const HANDOFF_SEEN_KEY = "valen.seenHandoff";

export function handoffSteps(leftKeys: LeftKeys): readonly HandoffStep[] {
  const keys = leftKeys === "esdf" ? "E S D F" : "W A S D";
  return [
    {
      text: `Left board: start your piece and line up two turns while it slides (${keys}, or flick twice on the left half). The numbers show where each turn happens.`,
      done: (s) => {
        const l = left(s);
        return moving(l) && queuedTurns(l) >= 2;
      },
    },
    {
      text: "Now look right: steer the right piece (arrows, or the right half) while the left one follows its route.",
      done: (s, start) => {
        const [l, r] = [left(s), right(s)];
        return moving(l) && queuedTurns(l) >= 1 && moving(r) && queuedTurns(r) >= 1 && key(r) !== start.right;
      },
    },
    {
      text: "Swap: line up two turns on the right board.",
      done: (s, start) => {
        const r = right(s);
        return moving(r) && queuedTurns(r) >= 2 && key(r) !== start.right;
      },
    },
    {
      text: "And back: steer the left piece while the right one runs its route.",
      done: (s, start) => {
        const [l, r] = [left(s), right(s)];
        return moving(r) && queuedTurns(r) >= 1 && moving(l) && queuedTurns(l) >= 1 && key(l) !== start.left;
      },
    },
  ];
}
