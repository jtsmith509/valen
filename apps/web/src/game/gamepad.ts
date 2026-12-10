import { type Command, Dir, type Direction } from "@valen/engine";

/**
 * Gamepad steering (decision 0027), for pads the browser reports with the "standard" layout: the D-pad (buttons
 * 12-15) or the left stick steers, the bottom face button (A, Cross) stops, Start pauses. Like the keyboard, input is
 * edge-triggered: holding a direction sends it once. The stick works like the anchored swipe: push past the trigger
 * to send a direction, push towards another to send that one, let it come back to the centre to send the same one
 * again. Pure: it reads a snapshot, so the tests need no browser.
 *
 * Two panels have two gamepad modes:
 * - "split" (one hand per piece): the D-pad or left stick steers the left piece and the right stick the right one;
 *   the left bumper or trigger stops the left piece, the right bumper or trigger the right one. A stops the left piece.
 * - "switch" (Josh, 2026-12-10): the left bumper picks the left board and the right bumper the right board; the
 *   D-pad and both sticks steer the picked board's piece, so under a chain ruleset each push lines up the turn for
 *   the next junction. A stops the picked piece; the left trigger stops the left piece, the right trigger the right.
 */
export type PadMode = "split" | "switch";
export interface PadSnapshot {
  /** Pressed state of each button, in the standard layout's order. */
  readonly buttons: readonly boolean[];
  /** Axis values in -1..1: 0 and 1 are the left stick, 2 and 3 the right stick (x right, y down). */
  readonly axes: readonly number[];
}

/** What one poll asks for: movement commands, and whether to toggle pause. */
export interface PadInput {
  readonly commands: Command[];
  readonly pause: boolean;
  /** Any button pressed or stick pushed this poll (for showing the player that their gamepad works). */
  readonly active: boolean;
}

export const PAD_BUTTON = {
  a: 0,
  lb: 4,
  rb: 5,
  lt: 6,
  rt: 7,
  start: 9,
  up: 12,
  down: 13,
  left: 14,
  right: 15,
} as const;
const DPAD: readonly [number, Direction][] = [
  [PAD_BUTTON.up, Dir.N],
  [PAD_BUTTON.down, Dir.S],
  [PAD_BUTTON.left, Dir.W],
  [PAD_BUTTON.right, Dir.E],
];
/** Stick deflection that counts as a push, and the centre zone that re-arms it. */
export const STICK_TRIGGER = 0.55;
export const STICK_REARM = 0.3;

/** Edge-triggered stick: a direction once per push, re-armed near the centre. */
class Stick {
  private dir: Direction | null = null;
  reset(): void {
    this.dir = null;
  }
  read(x: number, y: number): Direction | null {
    const r = Math.hypot(x, y);
    if (r < STICK_REARM) {
      this.dir = null;
    } else if (r >= STICK_TRIGGER) {
      const dir = Math.abs(x) > Math.abs(y) ? (x > 0 ? Dir.E : Dir.W) : y > 0 ? Dir.S : Dir.N;
      if (dir !== this.dir) {
        this.dir = dir;
        return dir;
      }
    }
    return null;
  }
}

export class PadReader {
  private prev: boolean[] = [];
  /** The board "switch" mode steers (0 left, 1 right). Kept across matches, like a player's habit. */
  selected = 0;
  private readonly left = new Stick();
  private readonly right = new Stick();

  /** Forget held buttons, e.g. when a new match starts or the pad disconnects. */
  reset(): void {
    this.prev = [];
    this.left.reset();
    this.right.reset();
  }

  /** One poll. With twoPanels, commands name the piece slot they steer (0 left, 1 right). */
  read(pad: PadSnapshot, twoPanels = false, mode: PadMode = "split"): PadInput {
    const now = pad.buttons;
    const down = (i: number) => (now[i] ?? false) && !(this.prev[i] ?? false);
    const commands: Command[] = [];
    const switching = twoPanels && mode === "switch";
    if (switching) {
      if (down(PAD_BUTTON.lb)) this.selected = 0;
      if (down(PAD_BUTTON.rb)) this.selected = 1;
    }
    // The slot the D-pad, left stick and A act on.
    const main = switching ? this.selected : 0;
    const on = (cmd: Extract<Command, { type: "move" | "stop" }>, slot: number): Command =>
      twoPanels ? { ...cmd, piece: slot } : cmd;
    for (const [button, dir] of DPAD) if (down(button)) commands.push(on({ type: "move", dir }, main));
    if (down(PAD_BUTTON.a)) commands.push(on({ type: "stop" }, main));
    if (twoPanels) {
      const leftStop = down(PAD_BUTTON.lt) || (!switching && down(PAD_BUTTON.lb));
      const rightStop = down(PAD_BUTTON.rt) || (!switching && down(PAD_BUTTON.rb));
      if (leftStop) commands.push({ type: "stop", piece: 0 });
      if (rightStop) commands.push({ type: "stop", piece: 1 });
    }
    const pause = down(PAD_BUTTON.start);

    let stickMoved = false;
    const leftDir = this.left.read(pad.axes[0] ?? 0, pad.axes[1] ?? 0);
    if (leftDir !== null) {
      commands.push(on({ type: "move", dir: leftDir }, main));
      stickMoved = true;
    }
    if (twoPanels) {
      const rightDir = this.right.read(pad.axes[2] ?? 0, pad.axes[3] ?? 0);
      if (rightDir !== null) {
        commands.push({ type: "move", dir: rightDir, piece: switching ? this.selected : 1 });
        stickMoved = true;
      }
    } else this.right.reset();

    const active = stickMoved || now.some((p, i) => p && !(this.prev[i] ?? false));
    this.prev = [...now];
    return { commands, pause, active };
  }
}

/** The first connected standard-layout gamepad as a snapshot, or null. Safe where the Gamepad API is missing or blocked. */
export function firstPad(): PadSnapshot | null {
  let pads: (Gamepad | null)[] = [];
  try {
    pads = navigator.getGamepads?.() ?? [];
  } catch {
    return null; // blocked by a permissions policy
  }
  // Only pads the browser maps to the standard layout: the button numbers below mean nothing on others.
  const pad = pads.find((p) => p?.connected && p.mapping === "standard");
  if (!pad) return null;
  return { buttons: pad.buttons.map((b) => b.pressed), axes: [...pad.axes] };
}
