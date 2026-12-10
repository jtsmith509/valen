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

/** The method a pointer event comes from. Pens count as touch: the gestures are the same. */
export function methodOfPointer(pointerType: string): MethodId {
  return pointerType === "mouse" ? "mouse" : "touch";
}

/**
 * The plate's order before any input: the likeliest method first. A touch-first device (coarse pointer, no hover)
 * puts Touch first; anything else puts Keyboard first. Order only: nothing is highlighted until the player acts.
 */
export function methodOrder(touchFirst: boolean): readonly ControlMethod[] {
  if (!touchFirst) return CONTROL_METHODS;
  const touch = CONTROL_METHODS.filter((m) => m.id === "touch");
  return [...touch, ...CONTROL_METHODS.filter((m) => m.id !== "touch")];
}
