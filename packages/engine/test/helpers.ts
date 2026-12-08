import { type Board, Dir, type Direction, opposite } from "../src/index.js";

/** Build a board from explicit edges: [x, y, direction] opens a reciprocal connection. */
export function makeBoard(
  width: number,
  height: number,
  edges: ReadonlyArray<readonly [number, number, Direction]>,
  starts: readonly [number, number],
): Board {
  const masks = new Array<number>(width * height).fill(0);
  for (const [x, y, d] of edges) {
    const c = y * width + x;
    const dx = d === Dir.E ? 1 : d === Dir.W ? -1 : 0;
    const dy = d === Dir.S ? 1 : d === Dir.N ? -1 : 0;
    const n = (y + dy) * width + (x + dx);
    masks[c] = (masks[c] as number) | d;
    masks[n] = (masks[n] as number) | opposite(d);
  }
  return {
    width,
    height,
    masks,
    starts: [starts[0], starts[1]],
    seed: 0,
    generatorVersion: "test",
    complexity: "beginner",
  };
}

/** A straight east-west corridor of `len` cells in a single row. */
export function corridor(len: number, starts: readonly [number, number]): Board {
  const edges: Array<[number, number, Direction]> = [];
  for (let x = 0; x < len - 1; x++) edges.push([x, 0, Dir.E]);
  return makeBoard(len, 1, edges, starts);
}

/** Full grid: every orthogonal neighbour connected. */
export function fullGrid(w: number, h: number, starts: readonly [number, number]): Board {
  const edges: Array<[number, number, Direction]> = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (x < w - 1) edges.push([x, y, Dir.E]);
      if (y < h - 1) edges.push([x, y, Dir.S]);
    }
  return makeBoard(w, h, edges, starts);
}
