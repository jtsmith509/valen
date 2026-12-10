import { ALL_DIRECTIONS, type Direction, delta, opposite, popcount4, rotate180 } from "./directions.js";

/**
 * A single panel path network. Cells are indexed row-major: index = y * width + x.
 * `masks[i]` holds the N/E/S/W connection bits of cell i. Connections are reciprocal.
 */
export interface Board {
  readonly width: number;
  readonly height: number;
  readonly masks: readonly number[];
  /** Symmetric starting cells: index 0 = Blue, 1 = Amber. */
  readonly starts: readonly [number, number];
  /** Provenance for replay compatibility (spec 10.3). */
  readonly seed: number;
  readonly generatorVersion: string;
  readonly complexity: BoardComplexity;
  /**
   * Multi-panel field (decision 0024): panels of `panelWidth` columns laid side by side, with no paths across the
   * seams. Absent on a single panel. Built by `combinePanels`.
   */
  readonly panelWidth?: number;
  /** Start squares per panel, [Blue, Amber], on a multi-panel field. `starts` is panel 0's pair. */
  readonly panelStarts?: readonly (readonly [number, number])[];
}

/** Board styles. "hubs" is experimental: four quadrants joined only through a few gate paths (decision 0014). */
export type BoardComplexity = "beginner" | "advanced" | "expert" | "hubs";

export function cellCount(b: Pick<Board, "width" | "height">): number {
  return b.width * b.height;
}

export function xy(b: Pick<Board, "width">, cell: number): { x: number; y: number } {
  return { x: cell % b.width, y: Math.floor(cell / b.width) };
}

export function cellAt(b: Pick<Board, "width" | "height">, x: number, y: number): number {
  if (x < 0 || y < 0 || x >= b.width || y >= b.height) return -1;
  return y * b.width + x;
}

/** Neighbouring cell index in a grid direction, or -1 when off the panel. Ignores path masks. */
export function gridNeighbor(b: Pick<Board, "width" | "height">, cell: number, d: Direction): number {
  const { x, y } = xy(b, cell);
  const { dx, dy } = delta(d);
  return cellAt(b, x + dx, y + dy);
}

export function connected(b: Board, cell: number, d: Direction): boolean {
  return ((b.masks[cell] ?? 0) & d) !== 0;
}

/** Cell reached by following a path connection, or -1 when no connection exists. */
export function step(b: Board, cell: number, d: Direction): number {
  return connected(b, cell, d) ? gridNeighbor(b, cell, d) : -1;
}

/** Direction from cell a to an orthogonally adjacent cell c, or null if not adjacent. */
export function directionBetween(b: Pick<Board, "width">, a: number, c: number): Direction | null {
  const d = c - a;
  if (d === 1 && c % b.width !== 0) return 2;
  if (d === -1 && a % b.width !== 0) return 8;
  if (d === b.width) return 4;
  if (d === -b.width) return 1;
  return null;
}

export function exits(b: Board, cell: number): Direction[] {
  const m = b.masks[cell] ?? 0;
  return ALL_DIRECTIONS.filter((d) => (m & d) !== 0);
}

export function degree(b: Board, cell: number): number {
  return popcount4(b.masks[cell] ?? 0);
}

/**
 * 180-degree rotation of a cell about its panel's centre. On a multi-panel field each panel rotates on its own
 * (the panels stay where they are), which is the field's fairness symmetry.
 */
export function rotateCell180(b: Pick<Board, "width" | "height" | "panelWidth">, cell: number): number {
  const pw = b.panelWidth;
  if (pw === undefined) return cellCount(b) - 1 - cell;
  const { x, y } = xy(b, cell);
  const left = x - (x % pw);
  return cellAt(b, left + pw - 1 - (x - left), b.height - 1 - y);
}

/** Number of panels: 1 unless the board is a multi-panel field. */
export function panelCount(b: Pick<Board, "width" | "panelWidth">): number {
  return b.panelWidth === undefined ? 1 : Math.floor(b.width / b.panelWidth);
}

/** Which panel a cell is on (0 = leftmost). */
export function panelOf(b: Pick<Board, "width" | "panelWidth">, cell: number): number {
  return b.panelWidth === undefined ? 0 : Math.floor((cell % b.width) / b.panelWidth);
}

/** Start squares per panel, [Blue, Amber]. A single panel has one pair, `starts`. */
export function panelStartsOf(b: Pick<Board, "starts" | "panelStarts">): readonly (readonly [number, number])[] {
  return b.panelStarts ?? [b.starts];
}

/** Every start ("home") square of one player, one per panel. */
export function homeSquares(b: Pick<Board, "starts" | "panelStarts">, player: 0 | 1): number[] {
  return panelStartsOf(b).map((pair) => pair[player]);
}

/**
 * Lay single-panel boards side by side as one field (decision 0024). All panels must have the same size and no
 * panel may itself be a field. Each panel keeps its own paths and starts; nothing connects across the seams.
 */
export function combinePanels(panels: readonly Board[], seed: number, generatorVersion: string): Board {
  const first = panels[0];
  if (!first || panels.length < 2) throw new Error("a field needs at least two panels");
  const { width: pw, height } = first;
  for (const p of panels) {
    if (p.width !== pw || p.height !== height) throw new Error("all panels of a field must have the same size");
    if (p.panelWidth !== undefined) throw new Error("a panel cannot itself be a multi-panel field");
  }
  const width = pw * panels.length;
  const masks = new Array<number>(width * height).fill(0);
  const toField = (panel: number, cell: number) => {
    const { x, y } = xy(first, cell);
    return y * width + panel * pw + x;
  };
  const panelStarts = panels.map((p, i) => [toField(i, p.starts[0]), toField(i, p.starts[1])] as const);
  panels.forEach((p, i) => {
    p.masks.forEach((m, c) => {
      masks[toField(i, c)] = m;
    });
  });
  return {
    width,
    height,
    masks,
    starts: panelStarts[0] as readonly [number, number],
    seed,
    generatorVersion,
    complexity: first.complexity,
    panelWidth: pw,
    panelStarts,
  };
}

/**
 * Reasons a board's multi-panel layout is malformed, or an empty list (always empty for a single panel):
 * whole panels, one start pair per panel inside that panel, and no path across a seam.
 */
export function fieldProblems(b: Board): string[] {
  const pw = b.panelWidth;
  if (pw === undefined) return b.panelStarts === undefined ? [] : ["panelStarts given without panelWidth"];
  const problems: string[] = [];
  if (!Number.isInteger(pw) || pw < 1 || b.width % pw !== 0 || b.width / pw < 2)
    return [`panelWidth ${pw} must split width ${b.width} into at least two whole panels`];
  const n = panelCount(b);
  const starts = b.panelStarts;
  if (!starts || starts.length !== n) problems.push(`a field of ${n} panels needs ${n} start pairs`);
  else {
    starts.forEach((pair, i) => {
      if (pair[0] === pair[1]) problems.push(`panel ${i} has both start squares on ${pair[0]}`);
      for (const c of pair)
        if (!(Number.isInteger(c) && c >= 0 && c < cellCount(b) && panelOf(b, c) === i))
          problems.push(`start ${c} is not on panel ${i}`);
    });
    if (starts[0]?.[0] !== b.starts[0] || starts[0]?.[1] !== b.starts[1])
      problems.push("starts must be panel 0's start pair");
  }
  for (let c = 0; c < cellCount(b); c++) {
    const x = c % b.width;
    if (x % pw === pw - 1 && x < b.width - 1 && connected(b, c, 2)) problems.push(`path crosses a seam at ${c}`);
    if (x % pw === 0 && x > 0 && connected(b, c, 8)) problems.push(`path crosses a seam at ${c}`);
  }
  return problems;
}

/**
 * Where an assisted slide would stop if a piece left `from` heading `d` with no further input
 * and no obstruction (spec 7.4). Returns the cells entered in order. Empty when `d` is not an exit.
 * The slide continues through straight corridors and forced corners, and stops at junctions
 * (more than one onward choice) and dead ends.
 */
export function slidePath(
  b: Board,
  from: number,
  d: Direction,
  maxLen = cellCount(b) * 4,
  junctionDefault: "stop" | "straight" = "stop",
): number[] {
  const path: number[] = [];
  let cell = from;
  let dir: Direction | null = d;
  while (dir !== null && path.length < maxLen) {
    const next = step(b, cell, dir);
    if (next < 0) break;
    path.push(next);
    cell = next;
    const auto: Direction | null = autoContinue(b, cell, dir);
    if (auto === null && junctionDefault === "straight" && degree(b, cell) >= 3 && connected(b, cell, dir)) continue;
    dir = auto;
  }
  return path;
}

/**
 * After entering `cell` while travelling `arrivedHeading`, the unique onward direction if the
 * route is unambiguous (excluding reversal), otherwise null (junction or dead end).
 */
export function autoContinue(b: Board, cell: number, arrivedHeading: Direction): Direction | null {
  const back = opposite(arrivedHeading);
  const onward = exits(b, cell).filter((d) => d !== back);
  return onward.length === 1 ? (onward[0] as Direction) : null;
}

export interface BoardValidation {
  ok: boolean;
  problems: string[];
  stats: {
    junctions: number;
    deadEnds: number;
    bridges: number;
    edges: number;
    /** Independent loops (cycle rank: edges - squares + 1 on a connected board). */
    loops: number;
    startDistance: number;
  };
}

/** Breadth-first distances over path connections. Unreachable cells are -1. */
export function distancesFrom(b: Board, source: number): number[] {
  const dist = new Array<number>(cellCount(b)).fill(-1);
  dist[source] = 0;
  const queue = [source];
  for (let qi = 0; qi < queue.length; qi++) {
    const c = queue[qi] as number;
    for (const d of exits(b, c)) {
      const n = step(b, c, d);
      if (n >= 0 && dist[n] === -1) {
        dist[n] = (dist[c] as number) + 1;
        queue.push(n);
      }
    }
  }
  return dist;
}

/** Count bridge edges (edges whose removal disconnects the graph). Tarjan, iterative-safe for small boards. */
export function countBridges(b: Board): number {
  const n = cellCount(b);
  const disc = new Array<number>(n).fill(-1);
  const low = new Array<number>(n).fill(0);
  let time = 0;
  let bridges = 0;
  const dfs = (u: number, parent: number): void => {
    disc[u] = low[u] = time++;
    for (const d of exits(b, u)) {
      const v = step(b, u, d);
      if (v < 0) continue;
      if (disc[v] === -1) {
        dfs(v, u);
        low[u] = Math.min(low[u] as number, low[v] as number);
        if ((low[v] as number) > (disc[u] as number)) bridges++;
      } else if (v !== parent) {
        low[u] = Math.min(low[u] as number, disc[v] as number);
      }
    }
  };
  for (let i = 0; i < n; i++) if (disc[i] === -1) dfs(i, -1);
  return bridges;
}

export interface ValidationLimits {
  maxBridgeFraction: number;
  minStartDistance: number;
  maxDeadEnds: number;
  /** Inclusive junction-count range (squares with three or more paths). Omitted: no limit. */
  junctions?: readonly [number, number];
  /** Inclusive range of independent loops (edges - squares + 1). Omitted: no limit. */
  loops?: readonly [number, number];
  /** Blue's start square must lie in the southern half (Amber's, by symmetry, in the northern half). */
  startsInOwnHalf?: boolean;
}

/** Competitive board validation (spec 10.1). */
export function validateBoard(b: Board, limits: ValidationLimits): BoardValidation {
  const problems: string[] = [];
  const n = cellCount(b);
  if (b.masks.length !== n) problems.push("mask count does not match dimensions");

  let edges = 0;
  let junctions = 0;
  let deadEnds = 0;
  for (let c = 0; c < n; c++) {
    const m = b.masks[c] ?? 0;
    if (m === 0) problems.push(`cell ${c} has no connections`);
    for (const d of ALL_DIRECTIONS) {
      if ((m & d) === 0) continue;
      const nb = gridNeighbor(b, c, d);
      if (nb < 0) {
        problems.push(`cell ${c} connects off the panel`);
        continue;
      }
      if (!connected(b, nb, opposite(d))) problems.push(`connection ${c}->${nb} is not reciprocal`);
      edges++;
    }
    const deg = popcount4(m);
    if (deg >= 3) junctions++;
    if (deg === 1) deadEnds++;
    // 180-degree rotational symmetry: the rotated cell must have the rotated mask.
    const rc = rotateCell180(b, c);
    let rotatedMask = 0;
    for (const d of ALL_DIRECTIONS) if ((m & d) !== 0) rotatedMask |= rotate180(d);
    if ((b.masks[rc] ?? -1) !== rotatedMask) problems.push(`cell ${c} breaks 180-degree symmetry`);
  }
  edges /= 2;

  const [s0, s1] = b.starts;
  if (rotateCell180(b, s0) !== s1) problems.push("start cells are not symmetric");
  const dist = distancesFrom(b, s0);
  if (dist.some((d) => d < 0)) problems.push("board is not fully connected");
  const startDistance = dist[s1] ?? -1;
  if (startDistance < limits.minStartDistance) problems.push(`start cells too close (${startDistance})`);
  if (degree(b, s0) < 2) problems.push("start cell is a dead end");
  if (deadEnds > limits.maxDeadEnds) problems.push(`too many dead ends (${deadEnds})`);

  const loops = edges - n + 1;
  if (limits.junctions && (junctions < limits.junctions[0] || junctions > limits.junctions[1]))
    problems.push(`junction count ${junctions} outside ${limits.junctions[0]}-${limits.junctions[1]}`);
  if (limits.loops && (loops < limits.loops[0] || loops > limits.loops[1]))
    problems.push(`loop count ${loops} outside ${limits.loops[0]}-${limits.loops[1]}`);
  if (limits.startsInOwnHalf && xy(b, s0).y < b.height / 2) problems.push("Blue does not start in the southern half");

  const bridges = countBridges(b);
  if (edges > 0 && bridges / edges > limits.maxBridgeFraction) {
    problems.push(`too many bottleneck bridges (${bridges}/${edges})`);
  }

  return {
    ok: problems.length === 0,
    problems,
    stats: { junctions, deadEnds, bridges, edges, loops, startDistance },
  };
}
