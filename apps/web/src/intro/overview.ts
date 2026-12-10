/**
 * The first How to play page: one diagram of the board and one animation of a whole (very short) match. Like
 * scenes.ts these only illustrate the rules; intro-scenes.test.ts checks the match against the sliding rules.
 */
import type { Cell, Scene } from "./scenes.js";

const BLUE_ROUTE: Cell[] = [
  [0, 5],
  [1, 5],
  [2, 5],
  [3, 5],
  [3, 4],
  [2, 4],
  [1, 4],
  [0, 4],
  [0, 3],
  [1, 3],
  [2, 3],
  [3, 3],
  [4, 3],
];
// Amber's route is Blue's turned 180 degrees, one square shorter, so Blue ends ahead.
const AMBER_ROUTE: Cell[] = BLUE_ROUTE.slice(0, -1).map(([x, y]) => [5 - x, 5 - y] as Cell);
const MS = 330;
const START = 400;
const CLOCK_END = START + (BLUE_ROUTE.length - 1) * MS + 250;

/** A whole match in a few seconds: both pieces claim squares, the clock runs out, the bigger territory wins. */
export const MATCH_SCENE: Scene = {
  id: "match",
  title: "A match in a few seconds",
  text: "Both pieces race to claim squares. When the clock runs out, the bigger territory wins.",
  width: 6,
  height: 6,
  paths: [
    BLUE_ROUTE,
    AMBER_ROUTE,
    // Loops in the empty corners, so the board reads as a maze; no piece travels them.
    [
      [4, 4],
      [5, 4],
      [5, 5],
      [4, 5],
      [4, 4],
    ],
    [
      [1, 1],
      [0, 1],
      [0, 0],
      [1, 0],
      [1, 1],
    ],
  ],
  owned: [
    { cell: [0, 5], player: 0 },
    { cell: [5, 0], player: 1 },
  ],
  actors: [
    { player: 0, route: BLUE_ROUTE, startMs: START, msPerSquare: MS },
    { player: 1, route: AMBER_ROUTE, startMs: START, msPerSquare: MS },
  ],
  marks: [
    { kind: "clock", fromMs: START, toMs: CLOCK_END },
    { kind: "result", fromMs: CLOCK_END },
  ],
  score: "counts",
  durationMs: CLOCK_END + 2200,
  stillMs: CLOCK_END + 1000,
};

/** The labelled board diagram: a small maze mid-match. */
export const DIAGRAM = {
  width: 5,
  height: 4,
  paths: [
    [
      [0, 1],
      [1, 1],
      [2, 1],
      [3, 1],
      [4, 1],
    ],
    [
      [2, 0],
      [2, 1],
      [2, 2],
      [2, 3],
    ],
    [
      [0, 1],
      [0, 2],
      [0, 3],
      [1, 3],
      [2, 3],
    ],
    [
      [4, 1],
      [4, 2],
      [4, 3],
      [3, 3],
    ],
    [
      [2, 0],
      [3, 0],
      [4, 0],
      [4, 1],
    ],
  ] as Cell[][],
  blue: [
    [0, 1],
    [1, 1],
    [0, 2],
    [0, 3],
    [1, 3],
  ] as Cell[],
  amber: [
    [4, 1],
    [4, 0],
    [3, 0],
    [4, 2],
  ] as Cell[],
  bluePiece: [1, 1] as Cell,
  amberPiece: [4, 2] as Cell,
  junction: [2, 1] as Cell,
};
