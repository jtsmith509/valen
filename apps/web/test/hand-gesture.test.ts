import { Dir } from "@valen/engine";
import { describe, expect, it } from "vitest";
import {
  assignHands,
  type GestureEvent,
  HandSteering,
  HandsSteering,
  isOpenPalm,
  LM,
  type Landmark,
} from "../src/game/hand-gesture";

type Pose = "point" | "palm" | "pinch";

/**
 * A synthetic hand in raw camera coordinates: middle knuckle at (cx, cy), wrist one hand length (s) below it.
 * "point" has the index straight and the other fingers curled; "palm" has all four straight; "pinch" puts the thumb
 * tip on the index tip.
 */
function hand(cx: number, cy: number, pose: Pose = "point", s = 0.15): Landmark[] {
  const lm: Landmark[] = Array.from({ length: 21 }, () => ({ x: cx, y: cy }));
  const at = (i: number, dx: number, dy: number) => {
    lm[i] = { x: cx + dx * s, y: cy + dy * s };
  };
  at(LM.wrist, 0, 1);
  at(LM.middleMcp, 0, 0);
  at(LM.indexMcp, -0.25, 0.05);
  // Middle joints of the four fingers.
  at(LM.indexPip, -0.25, -0.4);
  at(LM.middlePip, 0, -0.4);
  at(LM.ringPip, 0.22, -0.35);
  at(LM.pinkyPip, 0.4, -0.25);
  // Tips: the index is always straight; the others are straight only for an open hand.
  at(LM.indexTip, -0.25, -0.9);
  const open = pose === "palm";
  at(LM.middleTip, 0, open ? -1 : 0.1);
  at(LM.ringTip, 0.22, open ? -0.9 : 0.15);
  at(LM.pinkyTip, 0.4, open ? -0.7 : 0.2);
  if (pose === "pinch") at(LM.thumbTip, -0.25, -0.85);
  else at(LM.thumbTip, -0.7, 0.3);
  return lm;
}

/** Feed frames at 30 fps; returns every event. */
function run(steer: HandSteering, frames: (Landmark[] | null)[], start = 0): GestureEvent[] {
  const out: GestureEvent[] = [];
  frames.forEach((f, i) => {
    out.push(...steer.push(f, start + i * 33));
  });
  return out;
}

/** n frames moving the hand linearly from (x0, y0) to (x1, y1) in raw camera coordinates. */
function slide(x0: number, y0: number, x1: number, y1: number, n: number, pose: Pose = "point"): Landmark[][] {
  return Array.from({ length: n }, (_, i) => hand(x0 + ((x1 - x0) * (i + 1)) / n, y0 + ((y1 - y0) * (i + 1)) / n, pose));
}
const still = (x: number, y: number, n: number, pose: Pose = "point") => Array.from({ length: n }, () => hand(x, y, pose));
const moves = (ev: GestureEvent[]) => ev.filter((e) => e.type === "move").map((e) => (e.type === "move" ? e.dir : null));
const stops = (ev: GestureEvent[]) => ev.filter((e) => e.type === "stop").length;

describe("camera hand steering", () => {
  it("tells an open hand from a pointing one", () => {
    expect(isOpenPalm(hand(0.5, 0.5, "palm"))).toBe(true);
    expect(isOpenPalm(hand(0.5, 0.5, "point"))).toBe(false);
  });

  it("sends one turn per flick, in the player's own left and right (the camera image is mirrored)", () => {
    const s = new HandSteering();
    // Raw x going down is the player's right.
    const ev = run(s, [...still(0.5, 0.5, 5), ...slide(0.5, 0.5, 0.4, 0.5, 3)]);
    expect(moves(ev)).toEqual([Dir.E]);
    const s2 = new HandSteering();
    expect(moves(run(s2, [...still(0.5, 0.5, 5), ...slide(0.5, 0.5, 0.6, 0.5, 3)]))).toEqual([Dir.W]);
    const s3 = new HandSteering();
    expect(moves(run(s3, [...still(0.5, 0.5, 5), ...slide(0.5, 0.5, 0.5, 0.4, 3)]))).toEqual([Dir.N]);
    const s4 = new HandSteering();
    expect(moves(run(s4, [...still(0.5, 0.5, 5), ...slide(0.5, 0.5, 0.5, 0.6, 3)]))).toEqual([Dir.S]);
  });

  it("flick and return sends one turn, and the next flick another", () => {
    const s = new HandSteering();
    const ev = run(s, [
      ...still(0.5, 0.5, 5),
      ...slide(0.5, 0.5, 0.4, 0.5, 3), // right
      ...slide(0.4, 0.5, 0.5, 0.5, 3), // back home: no turn
      ...still(0.5, 0.5, 3),
      ...slide(0.5, 0.5, 0.5, 0.4, 3), // up
    ]);
    expect(moves(ev)).toEqual([Dir.E, Dir.N]);
  });

  it("ignores a small wobble", () => {
    const s = new HandSteering();
    const ev = run(s, [...still(0.5, 0.5, 3), ...slide(0.5, 0.5, 0.48, 0.51, 3), ...slide(0.48, 0.51, 0.5, 0.5, 3)]);
    expect(moves(ev)).toEqual([]);
  });

  it("scales with the hand: the same flick counts near the camera and further away", () => {
    // A far hand (half the size) needs half the distance in the frame.
    const far = (x: number, y: number) => hand(x, y, "point", 0.075);
    const s = new HandSteering();
    const frames = [far(0.5, 0.5), far(0.5, 0.5), far(0.5, 0.5), far(0.48, 0.5), far(0.46, 0.5)];
    expect(moves(run(s, frames))).toEqual([Dir.E]);
  });

  it("flick and stay: holding still out there makes it the new home", () => {
    const s = new HandSteering();
    const ev = run(s, [
      ...still(0.5, 0.5, 5),
      ...slide(0.5, 0.5, 0.4, 0.5, 3), // right, and stay
      ...still(0.4, 0.5, 15), // ~500 ms
      ...slide(0.4, 0.5, 0.4, 0.4, 3), // up from there
    ]);
    expect(moves(ev)).toEqual([Dir.E, Dir.N]);
  });

  it("an open hand stops once and never steers", () => {
    const s = new HandSteering();
    const ev = run(s, [
      ...still(0.5, 0.5, 3),
      ...still(0.5, 0.5, 6, "palm"),
      ...slide(0.5, 0.5, 0.35, 0.5, 4, "palm"), // waving the open hand does nothing
      ...still(0.35, 0.5, 4), // pointing again re-anchors here
    ]);
    expect(stops(ev)).toBe(1);
    expect(moves(ev)).toEqual([]);
  });

  it("a one-frame open hand is not a stop", () => {
    const s = new HandSteering();
    expect(stops(run(s, [...still(0.5, 0.5, 3), hand(0.5, 0.5, "palm"), ...still(0.5, 0.5, 3)]))).toBe(0);
  });

  it("pinch stops when pinch is the chosen stop", () => {
    const s = new HandSteering({ stop: "pinch", sensitivity: "normal" });
    const ev = run(s, [...still(0.5, 0.5, 3), ...still(0.5, 0.5, 3, "pinch"), ...still(0.5, 0.5, 3)]);
    expect(stops(ev)).toBe(1);
    expect(moves(ev)).toEqual([]);
    // With the open-hand stop, a pinch is just a hand shape.
    const p = new HandSteering();
    expect(stops(run(p, [...still(0.5, 0.5, 3), ...still(0.5, 0.5, 3, "pinch")]))).toBe(0);
  });

  it("losing the hand forgets the anchor", () => {
    const s = new HandSteering();
    const ev = run(s, [...still(0.5, 0.5, 3), null, null, ...still(0.3, 0.5, 3)]);
    expect(moves(ev)).toEqual([]);
  });

  it("measures how long a flick takes from first movement to the turn", () => {
    const s = new HandSteering();
    const ev = run(s, [...still(0.5, 0.5, 5), ...slide(0.5, 0.5, 0.4, 0.5, 4)]);
    const m = ev.find((e) => e.type === "move");
    expect(m?.type).toBe("move");
    if (m?.type === "move") expect(m.at - m.motionStart).toBeLessThanOrEqual(3 * 33);
  });

  it("two panels: a slot handed the other hand starts afresh instead of reading a turn (Codex review)", () => {
    const all = new HandsSteering();
    const a = hand(0.85, 0.5);
    const b = hand(0.65, 0.5);
    const events: GestureEvent[] = [];
    for (let i = 0; i < 5; i++) events.push(...all.push([a, b], 2, i * 33).map((e) => e.event));
    // The 0.85 hand leaves; the still 0.65 hand now lands in the left slot.
    for (let i = 5; i < 10; i++) events.push(...all.push([b], 2, i * 33).map((e) => e.event));
    expect(moves(events)).toEqual([]);
    // A single steering that is handed a far-away hand also starts afresh.
    const one = new HandSteering();
    expect(moves(run(one, [...still(0.8, 0.5, 4), ...still(0.4, 0.5, 4)]))).toEqual([]);
  });

  it("two panels: the hand on the player's left steers the left board", () => {
    const left = hand(0.8, 0.5); // raw x high = player's left
    const right = hand(0.2, 0.5);
    expect(assignHands([right, left], 2)).toEqual([left, right]);
    expect(assignHands([left], 2)).toEqual([left, null]);
    expect(assignHands([right], 2)).toEqual([null, right]);
    expect(assignHands([right, left], 1)).toEqual([right]);
  });
});
