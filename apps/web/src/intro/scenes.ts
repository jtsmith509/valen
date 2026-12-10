/**
 * Scripted illustrations for the how-to-play page. Each scene is a tiny hand-drawn board and a timeline: it only
 * illustrates the rules in docs/canonical-rules.md and never decides them (the engine does). Pure data and pure
 * functions of time, so the illustrations are testable without a browser.
 */

export type Cell = readonly [x: number, y: number];
/** Compass directions as the arrows a player presses. */
export type Arrow = "N" | "E" | "S" | "W";

export interface Actor {
  player: 0 | 1;
  /** Squares the piece visits in order; each step is to an adjacent square along a drawn path. */
  route: readonly Cell[];
  /** When the piece leaves route[0]. */
  startMs: number;
  msPerSquare: number;
}

export type Mark =
  /** A ring pulsing on a junction square. */
  | { kind: "junction"; cell: Cell; fromMs: number; toMs: number }
  /** A key being pressed (shown as a keycap in the corner). */
  | { kind: "key"; arrow: Arrow; fromMs: number; toMs: number }
  /** A turn waiting in the piece's buffer (shown as a chevron beside the piece, as in the game). */
  | { kind: "queued"; player: 0 | 1; arrow: Arrow; fromMs: number; toMs: number }
  /** The match clock running down from full to empty. */
  | { kind: "clock"; fromMs: number; toMs: number }
  /** The result banner once the clock has run out. */
  | { kind: "result"; fromMs: number };

export interface Scene {
  id: string;
  title: string;
  text: string;
  /** Replaces `text` when the match has no time limit (a step that talks about time running out). */
  untimedText?: string;
  width: number;
  height: number;
  /** Path polylines; consecutive cells are joined. */
  paths: readonly (readonly Cell[])[];
  /** Squares owned before the scene starts (start squares and earlier territory). */
  owned: readonly { cell: Cell; player: 0 | 1 }[];
  actors: readonly Actor[];
  marks: readonly Mark[];
  /** Show the square counts (and the lead) under the board. */
  score: "none" | "counts" | "lead";
  /** Length of one loop. */
  durationMs: number;
  /** The moment shown as a still picture when motion is reduced. */
  stillMs: number;
}

export interface Piece {
  player: 0 | 1;
  /** Position in cells (fractional while travelling). */
  x: number;
  y: number;
  /** Direction of travel, or null when stopped. */
  heading: Arrow | null;
}

export interface Frame {
  /** Owner per cell (index y * width + x), -1 for neutral. */
  owner: number[];
  pieces: Piece[];
  counts: [number, number];
  /** Squares that changed hands, with when, for ripples and "+1" badges. */
  claims: { cell: Cell; player: 0 | 1; atMs: number; stolen: boolean }[];
}

const idx = (s: Pick<Scene, "width">, [x, y]: Cell) => y * s.width + x;

export function arrowBetween(a: Cell, b: Cell): Arrow {
  if (b[0] > a[0]) return "E";
  if (b[0] < a[0]) return "W";
  return b[1] > a[1] ? "S" : "N";
}

/** The scene's board at time t (milliseconds from the start of a loop). */
export function frameAt(scene: Scene, t: number): Frame {
  const owner = new Array<number>(scene.width * scene.height).fill(-1);
  for (const o of scene.owned) owner[idx(scene, o.cell)] = o.player;

  // Every square entered by time t, in time order across all pieces.
  const entries: { cell: Cell; player: 0 | 1; atMs: number }[] = [];
  const pieces: Piece[] = [];
  for (const a of scene.actors) {
    const moved = Math.max(0, (t - a.startMs) / a.msPerSquare);
    const last = a.route.length - 1;
    const i = Math.min(Math.floor(moved), last);
    for (let k = 1; k <= i; k++)
      entries.push({ cell: a.route[k] as Cell, player: a.player, atMs: a.startMs + k * a.msPerSquare });
    const here = a.route[i] as Cell;
    if (i >= last) {
      pieces.push({ player: a.player, x: here[0], y: here[1], heading: null });
    } else {
      const next = a.route[i + 1] as Cell;
      const f = t < a.startMs ? 0 : moved - i;
      pieces.push({
        player: a.player,
        x: here[0] + (next[0] - here[0]) * f,
        y: here[1] + (next[1] - here[1]) * f,
        heading: t < a.startMs ? null : arrowBetween(here, next),
      });
    }
  }
  entries.sort((p, q) => p.atMs - q.atMs);
  const claims: Frame["claims"] = [];
  for (const e of entries) {
    const k = idx(scene, e.cell);
    const before = owner[k] as number;
    if (before === e.player) continue;
    owner[k] = e.player;
    claims.push({ ...e, stolen: before !== -1 });
  }
  const counts: [number, number] = [0, 0];
  for (const o of owner) if (o === 0 || o === 1) counts[o]++;
  return { owner, pieces, counts, claims };
}

/** Undirected path edges as "x,y|x,y" keys (sorted ends). */
export function edgeSet(scene: Scene): Set<string> {
  const out = new Set<string>();
  for (const line of scene.paths)
    for (let i = 1; i < line.length; i++) out.add(edgeKey(line[i - 1] as Cell, line[i] as Cell));
  return out;
}
export const edgeKey = (a: Cell, b: Cell) => [`${a[0]},${a[1]}`, `${b[0]},${b[1]}`].sort().join("|");

/** Number of paths leaving a square: three or more makes it a junction, where a piece needs a decision. */
export function degreeOf(scene: Scene, c: Cell, edges = edgeSet(scene)): number {
  let n = 0;
  for (const [dx, dy] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ] as const)
    if (edges.has(edgeKey(c, [c[0] + dx, c[1] + dy]))) n++;
  return n;
}

const row = (y: number, x0: number, x1: number): Cell[] => {
  const out: Cell[] = [];
  const s = x1 >= x0 ? 1 : -1;
  for (let x = x0; x !== x1 + s; x += s) out.push([x, y]);
  return out;
};

// Steps 1 and 2 share a board: a corridor that meets a crossing path at a junction, (3,1).
const JUNCTION: Cell = [3, 1];
const CROSSING_PATHS: Cell[][] = [
  row(1, 0, 4),
  [
    [3, 0],
    [3, 1],
    [3, 2],
  ],
  [
    [4, 0],
    [3, 0],
  ],
  row(2, 3, 0),
];
const SLIDE_MS = 380;

export const SCENES: readonly Scene[] = [
  {
    id: "slide",
    title: "Your piece slides by itself",
    text: "Tap a direction once and your piece keeps going, round corners too. It stops at a junction, where paths split, and waits for you. Pieces start slow and get faster every tenth of the game.",
    width: 5,
    height: 3,
    paths: CROSSING_PATHS,
    owned: [{ cell: [0, 1], player: 0 }],
    actors: [{ player: 0, route: row(1, 0, 3), startMs: 500, msPerSquare: SLIDE_MS }],
    marks: [
      { kind: "key", arrow: "E", fromMs: 150, toMs: 650 },
      { kind: "junction", cell: JUNCTION, fromMs: 500 + 3 * SLIDE_MS, toMs: 4000 },
    ],
    score: "none",
    durationMs: 4000,
    stillMs: 2400,
  },
  {
    id: "steer",
    title: "Steer ahead of time",
    text: "Press the next turn before you reach the junction. Your piece takes it without stopping. Arrow keys, WASD or a swipe.",
    width: 5,
    height: 3,
    paths: CROSSING_PATHS,
    owned: [{ cell: [0, 1], player: 0 }],
    actors: [
      {
        player: 0,
        route: [...row(1, 0, 3), [3, 2], [2, 2], [1, 2], [0, 2]],
        startMs: 500,
        msPerSquare: SLIDE_MS,
      },
    ],
    marks: [
      { kind: "key", arrow: "S", fromMs: 750, toMs: 1250 },
      { kind: "queued", player: 0, arrow: "S", fromMs: 800, toMs: 500 + 3 * SLIDE_MS },
    ],
    score: "none",
    durationMs: 4600,
    stillMs: 1350,
  },
  {
    id: "paint",
    title: "Claim every square you pass",
    text: "Entering a square makes it yours, and it stays yours after you leave. Cover ground to grow your territory.",
    width: 5,
    height: 5,
    paths: [[...row(0, 0, 4), ...row(1, 4, 4), ...row(2, 4, 0), ...row(3, 0, 0), ...row(4, 0, 4)]],
    owned: [{ cell: [0, 0], player: 0 }],
    actors: [
      {
        player: 0,
        route: [...row(0, 0, 4), ...row(1, 4, 4), ...row(2, 4, 0), ...row(3, 0, 0), ...row(4, 0, 4)],
        startMs: 400,
        msPerSquare: 250,
      },
    ],
    marks: [],
    score: "counts",
    durationMs: 5600,
    stillMs: 3000,
  },
  {
    id: "steal",
    title: "Take back Amber's squares",
    text: "Pass over Amber's squares to make them yours. Each one counts double: you gain a square and Amber loses one. A square held for 2 seconds is fortified (brighter, with corner marks) and takes two passes to take.",
    width: 5,
    height: 3,
    paths: [
      row(0, 0, 4),
      row(1, 0, 4),
      row(2, 0, 4),
      [
        [0, 0],
        [0, 1],
        [0, 2],
      ],
      [
        [4, 0],
        [4, 1],
        [4, 2],
      ],
    ],
    owned: [
      { cell: [0, 0], player: 0 },
      { cell: [0, 1], player: 0 },
      { cell: [0, 2], player: 0 },
      { cell: [1, 2], player: 0 },
      ...row(1, 1, 4).map((cell) => ({ cell, player: 1 as const })),
      ...row(0, 2, 4).map((cell) => ({ cell, player: 1 as const })),
      { cell: [4, 2], player: 1 },
    ],
    actors: [{ player: 0, route: row(1, 0, 4), startMs: 600, msPerSquare: 450 }],
    marks: [],
    score: "lead",
    durationMs: 4600,
    stillMs: 1900,
  },
  {
    id: "win",
    title: "Biggest territory wins",
    text: "When time runs out, whoever has more squares wins. Hold almost the whole board (58 of 64 squares) for 3 seconds and you win straight away.",
    untimedText:
      "With no time limit, the match goes on until someone holds almost the whole board (58 of 64 squares) for 3 seconds. That player wins.",
    width: 5,
    height: 5,
    paths: [
      [...row(0, 0, 3), [3, 1], ...row(1, 2, 0), ...row(2, 0, 3)],
      [...row(4, 4, 1), [1, 3], ...row(3, 2, 4), [4, 2], [4, 1], [4, 0]],
    ],
    owned: [
      { cell: [0, 0], player: 0 },
      { cell: [4, 4], player: 1 },
    ],
    actors: [
      {
        player: 0,
        route: [...row(0, 0, 3), [3, 1], ...row(1, 2, 0), ...row(2, 0, 3)],
        startMs: 300,
        msPerSquare: 320,
      },
      {
        player: 1,
        route: [...row(4, 4, 1), [1, 3], ...row(3, 2, 4), [4, 2], [4, 1], [4, 0]],
        startMs: 300,
        msPerSquare: 320,
      },
    ],
    marks: [
      { kind: "clock", fromMs: 300, toMs: 300 + 11 * 320 + 200 },
      { kind: "result", fromMs: 300 + 11 * 320 + 200 },
    ],
    score: "counts",
    durationMs: 5800,
    stillMs: 5000,
  },
];
