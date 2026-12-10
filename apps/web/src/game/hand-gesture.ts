import { Dir, type Direction } from "@valen/engine";

/**
 * Camera hand steering (prototype, decision 0030): turns the hand landmarks a tracker finds in front-camera frames
 * into the same moves and stops a swipe sends. Pure: it reads one frame of landmarks at a time, so the tests need no
 * camera or model.
 *
 * Steering works like the anchored swipe pad (decision 0027), with the index fingertip as the finger on the glass:
 * - While the fingertip rests, that spot is the anchor.
 * - Pushing it past the trigger distance from the anchor sends that direction once.
 * - Bringing it back near the anchor re-arms it, so flick-and-return sends one turn, not two.
 * - Pushing towards another direction while out sends that one (hysteresis keeps diagonals from flickering).
 * - Holding still out there for a moment makes it the new anchor, so "flick and stay" also works.
 *
 * Distances are in hand lengths (wrist to the middle finger's knuckle), not pixels, so the same flick counts whether
 * the hand is close to an iPhone or further from a propped-up iPad.
 *
 * Stopping: an open hand (all four fingers straight) or a pinch (thumb tip on index tip), chosen in Settings. While
 * pointing, the other fingers are curled, so opening the hand barely moves the index tip; that makes the open hand
 * the cleaner stop and the default. A pinch moves the index tip, so flicks are held off while the thumb closes in.
 */

/** A landmark in camera image coordinates: 0..1, x to the right of the raw (unmirrored) image, y down. */
export interface Landmark {
  readonly x: number;
  readonly y: number;
}

/** MediaPipe hand landmark indices used here. */
export const LM = {
  wrist: 0,
  thumbTip: 4,
  indexMcp: 5,
  indexPip: 6,
  indexTip: 8,
  middleMcp: 9,
  middlePip: 10,
  middleTip: 12,
  ringPip: 14,
  ringTip: 16,
  pinkyPip: 18,
  pinkyTip: 20,
} as const;

export type StopGesture = "palm" | "pinch";
export type Sensitivity = "small" | "normal" | "big";

/** Trigger and re-arm distances in hand lengths, by sensitivity. */
export const SENSITIVITY: Readonly<Record<Sensitivity, { trigger: number; rearm: number }>> = {
  small: { trigger: 0.3, rearm: 0.14 },
  normal: { trigger: 0.45, rearm: 0.2 },
  big: { trigger: 0.7, rearm: 0.3 },
};

export interface GestureOptions {
  readonly stop: StopGesture;
  readonly sensitivity: Sensitivity;
}

export const DEFAULT_GESTURE_OPTIONS: GestureOptions = { stop: "palm", sensitivity: "normal" };

/** Fingertip speed (hand lengths per second) below which the fingertip counts as resting. */
const REST_SPEED = 1.2;
/** How long the fingertip must rest out past the trigger before that spot becomes the new anchor. */
const SETTLE_MS = 350;
/** A new direction while out must beat the other axis by this factor. */
const HYSTERESIS = 1.3;
/** Frames an open hand must last before it stops the piece (a passing finger shape is not a stop). */
const PALM_FRAMES = 2;
/** Pinch closes below this thumb-to-index distance (hand lengths) and opens above the second. */
const PINCH_CLOSE = 0.3;
const PINCH_OPEN = 0.5;
/** While the thumb is this close to the index tip, the index is probably moving for a pinch: no flicks. */
const PINCH_GUARD = 0.7;
/**
 * A wrist that jumps further than this (hand lengths) in one frame is a different hand: in two-panel play a slot can
 * be handed the other hand when one leaves the frame. Steering starts afresh for it rather than reading the jump as a
 * flick. A real flick moves the wrist well under one hand length.
 */
const SWAP_JUMP = 1;
/** Hands smaller than this (fraction of the frame) are too far away to steer reliably. */
const MIN_HAND = 0.04;

export type GestureEvent =
  | { readonly type: "move"; readonly dir: Direction; readonly at: number; readonly motionStart: number }
  | { readonly type: "stop"; readonly at: number };

/**
 * What the preview draws: where the anchor and fingertip are, mirrored as the player sees themselves, in square units
 * (x and y both in fractions of the frame height, so x runs 0..aspect).
 */
export interface GestureView {
  readonly tip: Landmark | null;
  readonly anchor: Landmark | null;
  /** Trigger radius in the same units. */
  readonly triggerRadius: number;
  readonly pose: "none" | "point" | "palm" | "pinch";
  readonly armed: boolean;
}

const dist = (a: Landmark, b: Landmark) => Math.hypot(a.x - b.x, a.y - b.y);

/** Front cameras show a mirror image; steering follows the player's own right and left. */
const mirror = (p: Landmark, width = 1): Landmark => ({ x: width - p.x, y: p.y });

/** True when a finger's tip is further from the wrist than its middle joint: the finger is straight. */
function straight(lm: readonly Landmark[], tip: number, pip: number): boolean {
  const w = lm[LM.wrist] as Landmark;
  return dist(w, lm[tip] as Landmark) > dist(w, lm[pip] as Landmark) * 1.15;
}

/** All four fingers straight: an open hand. */
export function isOpenPalm(lm: readonly Landmark[]): boolean {
  return (
    straight(lm, LM.indexTip, LM.indexPip) &&
    straight(lm, LM.middleTip, LM.middlePip) &&
    straight(lm, LM.ringTip, LM.ringPip) &&
    straight(lm, LM.pinkyTip, LM.pinkyPip)
  );
}

/** Hand length: wrist to the middle finger's knuckle, the steadiest size measure the landmarks give. */
export function handLength(lm: readonly Landmark[]): number {
  return dist(lm[LM.wrist] as Landmark, lm[LM.middleMcp] as Landmark);
}

function dirOf(dx: number, dy: number): Direction {
  return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? Dir.E : Dir.W) : dy > 0 ? Dir.S : Dir.N;
}

/** One hand's steering. Feed it every camera frame, with null when the hand is not seen. */
export class HandSteering {
  private anchor: Landmark | null = null;
  private outDir: Direction | null = null;
  private prev: { tip: Landmark; t: number } | null = null;
  private prevWrist: Landmark | null = null;
  /** When the fingertip last left the rest zone (for measuring how long a flick takes to register). */
  private motionStart: number | null = null;
  private restSince: number | null = null;
  private palmFrames = 0;
  private stopped = false;
  private pinched = false;
  private view: GestureView = { tip: null, anchor: null, triggerRadius: 0, pose: "none", armed: false };

  /** Camera frame width over height. Landmarks are fractions of each side, so x is stretched to match y. */
  aspect = 1;

  constructor(public options: GestureOptions = DEFAULT_GESTURE_OPTIONS) {}

  /** The latest state, for the camera preview. */
  get state(): GestureView {
    return this.view;
  }

  reset(): void {
    this.anchor = null;
    this.outDir = null;
    this.prev = null;
    this.prevWrist = null;
    this.motionStart = null;
    this.restSince = null;
    this.palmFrames = 0;
    this.stopped = false;
    this.pinched = false;
    this.view = { tip: null, anchor: null, triggerRadius: 0, pose: "none", armed: false };
  }

  /** One frame at time t (ms). Returns the moves and stops this frame asks for. */
  push(raw: readonly Landmark[] | null, t: number): GestureEvent[] {
    if (!raw || raw.length < 21) {
      this.reset();
      return [];
    }
    // Work in square units (fractions of the frame height on both axes).
    const a = this.aspect;
    const landmarks = raw.map((p) => ({ x: p.x * a, y: p.y }));
    const size = handLength(landmarks);
    if (size < MIN_HAND) {
      this.reset();
      return [];
    }
    const wrist = landmarks[LM.wrist] as Landmark;
    if (this.prevWrist && dist(wrist, this.prevWrist) / size > SWAP_JUMP) {
      // A different hand: keep any stop shape state from leaking across, and start afresh.
      this.reset();
    }
    this.prevWrist = wrist;
    const tip = mirror(landmarks[LM.indexTip] as Landmark, a);
    const { trigger, rearm } = SENSITIVITY[this.options.sensitivity];
    const events: GestureEvent[] = [];

    // Stop gestures. Edge-triggered: holding the shape stops once; steering resumes when the shape goes.
    const palm = isOpenPalm(landmarks);
    this.palmFrames = palm ? this.palmFrames + 1 : 0;
    const pinchGap = dist(landmarks[LM.thumbTip] as Landmark, landmarks[LM.indexTip] as Landmark) / size;
    if (this.pinched ? pinchGap < PINCH_OPEN : pinchGap < PINCH_CLOSE) this.pinched = true;
    else this.pinched = false;
    const stopShape = this.options.stop === "palm" ? this.palmFrames >= PALM_FRAMES : this.pinched;
    // An open hand never steers, whichever stop is chosen: it is the "hands off" shape.
    const holding = stopShape || palm || (this.options.stop === "pinch" && pinchGap < PINCH_GUARD);
    if (stopShape && !this.stopped) events.push({ type: "stop", at: t });
    this.stopped = stopShape;
    if (holding) {
      // Re-anchor where the fingertip is when steering resumes.
      this.anchor = null;
      this.outDir = null;
      this.prev = { tip, t };
      this.motionStart = null;
      this.view = {
        tip,
        anchor: null,
        triggerRadius: trigger * size,
        pose: stopShape ? (this.options.stop === "palm" ? "palm" : "pinch") : palm ? "palm" : "point",
        armed: false,
      };
      return events;
    }

    const dt = this.prev ? Math.max(1, t - this.prev.t) : 0;
    const speed = this.prev ? dist(tip, this.prev.tip) / size / (dt / 1000) : 0;
    this.prev = { tip, t };
    const resting = speed < REST_SPEED;

    if (!this.anchor) this.anchor = tip;
    const dx = (tip.x - this.anchor.x) / size;
    const dy = (tip.y - this.anchor.y) / size;
    const r = Math.hypot(dx, dy);

    if (this.outDir === null) {
      if (r >= trigger) {
        const dir = dirOf(dx, dy);
        events.push({ type: "move", dir, at: t, motionStart: this.motionStart ?? t });
        this.outDir = dir;
        this.restSince = null;
      } else if (resting && r < rearm) {
        // Let the anchor follow a slowly drifting hand, so it stays where the fingertip rests.
        this.anchor = {
          x: this.anchor.x + (tip.x - this.anchor.x) * 0.3,
          y: this.anchor.y + (tip.y - this.anchor.y) * 0.3,
        };
        this.motionStart = null;
      } else if (this.motionStart === null) {
        this.motionStart = t;
      }
    } else if (r < rearm) {
      // Back home: ready for the next flick.
      this.outDir = null;
      this.motionStart = null;
      this.restSince = null;
    } else {
      if (r >= trigger) {
        const ax = Math.abs(dx);
        const ay = Math.abs(dy);
        const dir = dirOf(dx, dy);
        const clear = ax > ay ? ax > ay * HYSTERESIS : ay > ax * HYSTERESIS;
        if (dir !== this.outDir && clear) {
          events.push({ type: "move", dir, at: t, motionStart: t });
          this.outDir = dir;
          this.restSince = null;
        }
      }
      // Held still out there: that spot becomes home.
      if (resting) {
        this.restSince ??= t;
        if (t - this.restSince >= SETTLE_MS) {
          this.anchor = tip;
          this.outDir = null;
          this.motionStart = null;
          this.restSince = null;
        }
      } else this.restSince = null;
    }

    this.view = {
      tip,
      anchor: this.anchor,
      triggerRadius: trigger * size,
      pose: "point",
      armed: this.outDir === null,
    };
    return events;
  }
}

/**
 * Which panel each seen hand steers in two-panel play: the hand on the player's left steers the left board. Hands are
 * sorted by mirrored wrist position, so this does not depend on the tracker's left/right guess, which flips easily.
 * With one hand seen, it steers the panel on its side of the frame.
 */
export function assignHands(hands: readonly (readonly Landmark[])[], panels: number): (readonly Landmark[] | null)[] {
  const slots: (readonly Landmark[] | null)[] = Array.from({ length: panels }, () => null);
  if (panels <= 1) {
    slots[0] = hands[0] ?? null;
    return slots;
  }
  const xs = hands.map((h) => ({ h, x: 1 - (h[LM.wrist] as Landmark).x }));
  if (xs.length === 1) {
    const only = xs[0] as { h: readonly Landmark[]; x: number };
    slots[only.x < 0.5 ? 0 : 1] = only.h;
  } else if (xs.length >= 2) {
    xs.sort((a, b) => a.x - b.x);
    slots[0] = (xs[0] as { h: readonly Landmark[] }).h;
    slots[1] = (xs[xs.length - 1] as { h: readonly Landmark[] }).h;
  }
  return slots;
}

/**
 * Every steering hand together: assigns the seen hands to panels and feeds each panel's steering. When the number of
 * hands seen changes, a hand may move to the other slot (two hands in one half, one leaves), so every slot starts
 * afresh: its next frame sets a new home instead of reading the other hand's position as a flick (Codex review).
 */
export class HandsSteering {
  readonly steering: HandSteering[] = [new HandSteering(), new HandSteering()];
  private lastCount = 0;

  setOptions(options: GestureOptions): void {
    for (const s of this.steering) s.options = options;
  }

  reset(): void {
    for (const s of this.steering) s.reset();
    this.lastCount = 0;
  }

  /** One frame: the gestures per panel slot. */
  push(
    hands: readonly (readonly Landmark[])[],
    panels: number,
    t: number,
    aspect = 1,
  ): { slot: number; event: GestureEvent }[] {
    if (hands.length !== this.lastCount) for (const s of this.steering) s.reset();
    this.lastCount = hands.length;
    const out: { slot: number; event: GestureEvent }[] = [];
    assignHands(hands, panels).forEach((lm, slot) => {
      const steer = this.steering[slot];
      if (!steer) return;
      steer.aspect = aspect;
      for (const event of steer.push(lm, t)) out.push({ slot, event });
    });
    return out;
  }
}
