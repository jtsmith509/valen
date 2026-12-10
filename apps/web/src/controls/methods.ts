import type { PadMode } from "../game/gamepad.js";
import type { LeftKeys } from "../game/left-hand.js";

/**
 * The controls plate's content (decision 0027): every way to steer, one entry per input method. The game cannot know
 * what the player holds, so the plate shows them all and lights up whichever the player uses first.
 *
 * Each line is one action. For two-panel play (decision 0024) a method gains lines per hand (left panel, right panel)
 * rather than new methods, so the plate keeps one tile per device.
 */
export type MethodId = "keys" | "touch" | "mouse" | "pad";

/** A key cap or gamepad button, drawn as a key. */
export interface Key {
  readonly key: string;
}
/** One line of a tile: words and keys in reading order, e.g. [Space] stops. */
export type ControlLine = readonly (string | Key)[];

export interface ControlMethod {
  readonly id: MethodId;
  readonly title: string;
  readonly lines: readonly ControlLine[];
}

const k = (key: string): Key => ({ key });

export const CONTROL_METHODS: readonly ControlMethod[] = [
  {
    id: "keys",
    title: "Keyboard",
    lines: [
      [k("↑"), k("←"), k("↓"), k("→"), "steer"],
      [k("W"), "up", k("A"), "left", k("S"), "down", k("D"), "right"],
      [k("Space"), "stops", k("P"), "pauses"],
    ],
  },
  {
    id: "touch",
    title: "Touch",
    lines: [
      ["Hold a finger on the board or pad, flick to steer"],
      ["Keep holding to flick again. Tap the pad to stop"],
    ],
  },
  {
    id: "mouse",
    title: "Mouse or trackpad",
    lines: [["Press on the board and drag to steer"], ["Keep holding to drag again. Click the pad to stop"]],
  },
  {
    id: "pad",
    title: "Gamepad",
    lines: [
      [k("D-pad"), "or left stick steers"],
      [k("A"), "stops", k("Start"), "pauses"],
    ],
  },
];

/** What the plate should describe: the player's current settings (decision 0029, Codex playthrough 2026-12-10). */
export interface ControlContext {
  readonly twoPanels: boolean;
  readonly leftKeys: LeftKeys;
  readonly padMode: PadMode;
}

/** The left-hand steering keys as caps with words: W up, A left, S down, D right (or the ESDF layout). */
function leftSteer(leftKeys: LeftKeys): ControlLine {
  const [up, left, down, right] = leftKeys === "esdf" ? ["E", "S", "D", "F"] : ["W", "A", "S", "D"];
  return [k(up), "up", k(left), "left", k(down), "down", k(right), "right"];
}

/**
 * The plate's tiles for the current settings. One panel with the default keys is `CONTROL_METHODS`; two panels add a
 * line per hand, and the keyboard and gamepad tiles follow Settings > Left hand and Gamepad, two panels.
 */
export function controlMethods(ctx?: ControlContext): readonly ControlMethod[] {
  if (!ctx) return CONTROL_METHODS;
  const leftStop: ControlLine = ctx.leftKeys === "esdf" ? [k("A"), "or", k("Space")] : [k("Space"), "or", k("Q")];
  if (!ctx.twoPanels) {
    if (ctx.leftKeys === "wasd") return CONTROL_METHODS;
    return CONTROL_METHODS.map((m) =>
      m.id === "keys"
        ? {
            ...m,
            lines: [
              [k("↑"), k("←"), k("↓"), k("→"), "steer"],
              leftSteer("esdf"),
              [...leftStop, "stops", k("P"), "pauses"],
            ],
          }
        : m,
    );
  }
  const pad: ControlMethod =
    ctx.padMode === "switch"
      ? {
          id: "pad",
          title: "Gamepad",
          lines: [
            [k("LB"), "picks the left board,", k("RB"), "the right"],
            ["Either stick or the", k("D-pad"), "steers it; push again to chain turns"],
            [k("A"), "stops it,", k("LT"), k("RT"), "stop left, right,", k("Start"), "pauses"],
          ],
        }
      : {
          id: "pad",
          title: "Gamepad",
          lines: [
            ["Left board:", k("Left stick"), "or", k("D-pad"), ",", k("LB"), "stops"],
            ["Right board:", k("Right stick"), ",", k("RB"), "stops"],
            [k("Start"), "pauses"],
          ],
        };
  return [
    {
      id: "keys",
      title: "Keyboard",
      lines: [
        ["Left board:", ...leftSteer(ctx.leftKeys)],
        [...leftStop, "stops the left piece"],
        ["Right board:", k("↑"), k("←"), k("↓"), k("→"), "steer"],
        [k("Right Shift"), "or", k("Enter"), "stops the right piece,", k("P"), "pauses"],
      ],
    },
    {
      id: "touch",
      title: "Touch",
      lines: [["One thumb on each half of the board: hold and flick to steer"], ["Tap a half to stop its piece"]],
    },
    {
      id: "mouse",
      title: "Mouse or trackpad",
      lines: [["Press on a half of the board and drag to steer its piece"], ["Click a half to stop its piece"]],
    },
    pad,
  ];
}

/** The method a pointer event comes from. Pens count as touch: the gestures are the same. */
export function methodOfPointer(pointerType: string): MethodId {
  return pointerType === "mouse" ? "mouse" : "touch";
}

/**
 * The plate's order before any input: the likeliest method first. A touch-first device (coarse pointer, no hover)
 * puts Touch first; anything else puts Keyboard first. Order only: nothing is highlighted until the player acts.
 */
export function methodOrder(touchFirst: boolean, ctx?: ControlContext): readonly ControlMethod[] {
  const methods = controlMethods(ctx);
  if (!touchFirst) return methods;
  const touch = methods.filter((m) => m.id === "touch");
  return [...touch, ...methods.filter((m) => m.id !== "touch")];
}
