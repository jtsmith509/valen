import { Dir, type Direction } from "@valen/engine";

/**
 * Left-hand key layouts. Josh found WASD + Space tough for the left hand in two-panel play (2026-12-10), so the left
 * hand can use ESDF instead: the fingers rest on the home row (index on F's bump) and the pinky's resting key, A,
 * stops. In every layout Space and Left Shift also stop the left piece, so nothing a player already learned breaks.
 */
export type LeftKeys = "wasd" | "esdf";

interface Layout {
  /** Steering keys, lower case, by direction. */
  readonly dirs: Readonly<Record<string, Direction>>;
  /** Extra lower-case stop keys besides Space and Left Shift. */
  readonly stops: readonly string[];
  /** The layout in words, for hints: "WASD, Q or Space stops". */
  readonly hint: string;
  /** Settings label. */
  readonly label: string;
}

export const LEFT_LAYOUTS: Readonly<Record<LeftKeys, Layout>> = {
  wasd: {
    dirs: { w: Dir.N, a: Dir.W, s: Dir.S, d: Dir.E },
    stops: ["q"],
    hint: "WASD, Space or Q stops",
    label: "W A S D, Space or Q stops",
  },
  esdf: {
    dirs: { e: Dir.N, s: Dir.W, d: Dir.S, f: Dir.E },
    stops: ["a"],
    hint: "ESDF, A or Space stops",
    label: "E S D F, A or Space stops (home row)",
  },
};

export const LEFT_KEYS_STORAGE = "valen.leftKeys";

export function parseLeftKeys(v: string | null | undefined): LeftKeys {
  return v === "esdf" ? "esdf" : "wasd";
}

/** The direction a left-hand key steers, if it is one. Letter case does not matter (Caps Lock, Shift held). */
export function leftDir(layout: LeftKeys, key: string): Direction | undefined {
  return key.length === 1 ? LEFT_LAYOUTS[layout].dirs[key.toLowerCase()] : undefined;
}

/** True for a key that stops the left piece: Space, Left Shift, or the layout's own stop key. */
export function isLeftStop(layout: LeftKeys, e: { key: string; location: number }): boolean {
  if (e.key === " ") return true;
  if (e.key === "Shift") return e.location !== 2;
  return e.key.length === 1 && LEFT_LAYOUTS[layout].stops.includes(e.key.toLowerCase());
}
