import type { Board } from "@valen/engine";

/**
 * A small hand-drawn board for teaching. Rows alternate between cell rows and link rows:
 *
 *   C-o-o *      cell rows: one character per square at even columns, "-" at odd columns joins two squares
 *   |   |        link rows: "|" under a square joins it to the square below
 *   o-o-o-A
 *
 * Square characters: "o" path, "C" Cyan's start, "A" Amber's start, "x" Amber's hidden start (no paths),
 * "*" the star (a target), "a" a square Amber already owns, "c" a square Cyan already owns, "." no path.
 */
export interface Sketch {
  readonly board: Board;
  /** Cells by mark: "*" stars, "a" Amber-owned, "c" Cyan-owned. */
  readonly marks: {
    readonly star: readonly number[];
    readonly amber: readonly number[];
    readonly cyan: readonly number[];
  };
  /** Whether Amber starts on a square with no paths (a hidden, unused Amber). */
  readonly amberHidden: boolean;
}

export function sketchBoard(rows: readonly string[], seed = 0): Sketch {
  if (rows.length % 2 === 0) throw new Error("a sketch has an odd number of rows (cell rows and link rows)");
  const height = (rows.length + 1) / 2;
  const width = Math.max(...rows.filter((_, i) => i % 2 === 0).map((r) => Math.ceil(r.length / 2)));
  const masks = new Array<number>(width * height).fill(0);
  const ch = (r: number, c: number) => rows[r]?.[c] ?? " ";
  let cyan = -1;
  let amber = -1;
  let amberHidden = false;
  const star: number[] = [];
  const amberOwned: number[] = [];
  const cyanOwned: number[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const k = ch(2 * y, 2 * x);
      if (!"oCAx*ac. ".includes(k)) throw new Error(`unknown square "${k}" at ${x},${y}`);
      if (k === "C") cyan = i;
      if (k === "A" || k === "x") amber = i;
      if (k === "x") amberHidden = true;
      if (k === "*") star.push(i);
      if (k === "a") amberOwned.push(i);
      if (k === "c") cyanOwned.push(i);
      if (x + 1 < width && ch(2 * y, 2 * x + 1) === "-") {
        masks[i] = (masks[i] ?? 0) | 2;
        masks[i + 1] = (masks[i + 1] ?? 0) | 8;
      }
      if (y + 1 < height && ch(2 * y + 1, 2 * x) === "|") {
        masks[i] = (masks[i] ?? 0) | 4;
        masks[i + width] = (masks[i + width] ?? 0) | 1;
      }
    }
  }
  if (cyan < 0 || amber < 0) throw new Error("a sketch needs a C and an A (or x)");
  const board: Board = {
    width,
    height,
    masks,
    starts: [cyan, amber],
    seed,
    generatorVersion: "sketch@1",
    complexity: "beginner",
  };
  return { board, marks: { star, amber: amberOwned, cyan: cyanOwned }, amberHidden };
}
