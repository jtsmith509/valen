import { type Board, cellCount, exits, step } from "./board.js";

/**
 * Pure helpers for the territory-weakness experiments (decision 0012). They read an ownership array
 * (NEUTRAL = -1, else the owning player) and never mutate it, so the engine and the AI share them.
 */

const NEUTRAL = -1;

/** Cells reachable from `starts` along board paths while `inside(cell)` holds (starts included if inside). */
function flood(board: Board, starts: readonly number[], inside: (cell: number) => boolean): Uint8Array {
  const seen = new Uint8Array(cellCount(board));
  const stack: number[] = [];
  for (const c of starts)
    if (c >= 0 && !seen[c] && inside(c)) {
      seen[c] = 1;
      stack.push(c);
    }
  while (stack.length > 0) {
    const c = stack.pop() as number;
    for (const d of exits(board, c)) {
      const n = step(board, c, d);
      if (n >= 0 && !seen[n] && inside(n)) {
        seen[n] = 1;
        stack.push(n);
      }
    }
  }
  return seen;
}

/**
 * Supply lines: the cells `player` owns that no path of `player`'s own cells links to any anchor
 * (anchors the player does not own are ignored).
 */
export function unsuppliedCells(
  board: Board,
  owner: readonly number[],
  player: number,
  anchors: readonly number[],
): number[] {
  const own = (c: number) => owner[c] === player;
  const linked = flood(board, anchors, own);
  const cut: number[] = [];
  for (let c = 0; c < owner.length; c++) if (own(c) && !linked[c]) cut.push(c);
  return cut;
}

/**
 * Enclosure: the cells `player` has walled off. With `takesEnemy`, these are groups of cells `player` does not
 * own; otherwise groups of neutral cells whose every neighbour along a path is `player`'s. A group counts when
 * it has at most `maxCells` cells and no cell in `blocked` (the opposing piece's square).
 */
export function enclosedCells(
  board: Board,
  owner: readonly number[],
  player: number,
  rule: { readonly maxCells: number; readonly takesEnemy: boolean },
  blocked: readonly number[],
): number[] {
  const n = owner.length;
  const inside = rule.takesEnemy ? (c: number) => owner[c] !== player : (c: number) => owner[c] === NEUTRAL;
  const group = new Int32Array(n).fill(-1);
  const result: number[] = [];
  for (let c0 = 0; c0 < n; c0++) {
    if (group[c0] !== -1 || !inside(c0)) continue;
    const members: number[] = [];
    let walled = true;
    const stack = [c0];
    group[c0] = c0;
    while (stack.length > 0) {
      const c = stack.pop() as number;
      members.push(c);
      for (const d of exits(board, c)) {
        const m = step(board, c, d);
        if (m < 0) continue;
        if (inside(m)) {
          if (group[m] === -1) {
            group[m] = c0;
            stack.push(m);
          }
        } else if (owner[m] !== player) walled = false; // a neutral-only group touching enemy ground is open
      }
    }
    if (walled && members.length <= rule.maxCells && !members.some((c) => blocked.includes(c))) result.push(...members);
  }
  return result;
}
