import { type Command, Dir, type Direction } from "@valen/engine";

/**
 * Gamepad steering (decision 0027), for pads the browser reports with the "standard" layout: the D-pad (buttons
 * 12-15) or the left stick steers, the bottom face button (A, Cross) stops, Start pauses. Like the keyboard, input is
 * edge-triggered: holding a direction sends it once. The stick works like the anchored swipe: push past the trigger
 * to send a direction, push towards another to send that one, let it come back to the centre to send the same one
 * again. Pure: it reads a snapshot, so the tests need no browser.
 */
export interface PadSnapshot {
  /** Pressed state of each button, in the standard layout's order. */
  readonly buttons: readonly boolean[];
  /** Axis values in -1..1: 0 and 1 are the left stick (x right, y down). */
  readonly axes: readonly number[];
}

/** What one poll asks for: movement commands, and whether to toggle pause. */
export interface PadInput {
  readonly commands: Command[];
  readonly pause: boolean;
  /** Any button pressed or stick pushed this poll (for showing the player that their gamepad works). */
  readonly active: boolean;
}

export const PAD_BUTTON = { a: 0, start: 9, up: 12, down: 13, left: 14, right: 15 } as const;
const DPAD: readonly [number, Direction][] = [
  [PAD_BUTTON.up, Dir.N],
  [PAD_BUTTON.down, Dir.S],
  [PAD_BUTTON.left, Dir.W],
  [PAD_BUTTON.right, Dir.E],
];
/** Stick deflection that counts as a push, and the centre zone that re-arms it. */
export const STICK_TRIGGER = 0.55;
export const STICK_REARM = 0.3;

export class PadReader {
  private prev: boolean[] = [];
  private stickDir: Direction | null = null;

  /** Forget held buttons, e.g. when a new match starts or the pad disconnects. */
  reset(): void {
    this.prev = [];
    this.stickDir = null;
  }

  read(pad: PadSnapshot): PadInput {
    const now = pad.buttons;
    const down = (i: number) => (now[i] ?? false) && !(this.prev[i] ?? false);
    const commands: Command[] = [];
    for (const [button, dir] of DPAD) if (down(button)) commands.push({ type: "move", dir });
    if (down(PAD_BUTTON.a)) commands.push({ type: "stop" });
    const pause = down(PAD_BUTTON.start);

    const x = pad.axes[0] ?? 0;
    const y = pad.axes[1] ?? 0;
    const r = Math.hypot(x, y);
    let stickMoved = false;
    if (r < STICK_REARM) {
      this.stickDir = null;
    } else if (r >= STICK_TRIGGER) {
      const dir = Math.abs(x) > Math.abs(y) ? (x > 0 ? Dir.E : Dir.W) : y > 0 ? Dir.S : Dir.N;
      if (dir !== this.stickDir) {
        this.stickDir = dir;
        commands.push({ type: "move", dir });
        stickMoved = true;
      }
    }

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
