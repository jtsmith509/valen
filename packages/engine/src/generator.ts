import {
  type Board,
  type BoardComplexity,
  cellCount,
  combinePanels,
  degree,
  distancesFrom,
  gridNeighbor,
  rotateCell180,
  type ValidationLimits,
  validateBoard,
  xy,
} from "./board.js";
import { Dir, type Direction, opposite } from "./directions.js";
import { createRng, deriveSeed, type Rng } from "./rng.js";

/**
 * Board standard versions (decision 0019). Version 2, the default, adds per-style junction and loop ranges, a longer
 * minimum start distance and starts in each player's own half to version 1's rules. For any seed whose first
 * candidate already met version 2, both versions give the same board; other seeds move to their next candidate.
 */
export type BoardStandardVersion = 1 | 2;
export const BOARD_STANDARD_VERSION: BoardStandardVersion = 2;
export const GENERATOR_VERSION = "braid-sym180@2";
/** Experimental hub boards (decision 0014). */
export const HUB_GENERATOR_VERSION = "hubs-sym180@2";
const GENERATOR_VERSIONS: Record<BoardStandardVersion, { braid: string; hubs: string }> = {
  1: { braid: "braid-sym180@1", hubs: "hubs-sym180@1" },
  2: { braid: GENERATOR_VERSION, hubs: HUB_GENERATOR_VERSION },
};

export interface GeneratorOptions {
  width?: number;
  height?: number;
  complexity?: BoardComplexity;
  /** Which board standard to meet. Default: the current one ({@link BOARD_STANDARD_VERSION}). */
  standard?: BoardStandardVersion;
}

interface ComplexityProfile {
  /** "dfs" carves long winding corridors; "kruskal" produces a branchier network. */
  tree: "dfs" | "kruskal";
  /** Probability of opening each extra (non-tree) edge pair: more = more junctions/routes. */
  extraEdgeChance: number;
  limits: ValidationLimits;
}

const PROFILES: Record<BoardComplexity, ComplexityProfile> = {
  beginner: {
    tree: "dfs",
    extraEdgeChance: 0.0,
    limits: { maxBridgeFraction: 0.2, minStartDistance: 6, maxDeadEnds: 0 },
  },
  advanced: {
    tree: "dfs",
    extraEdgeChance: 0.15,
    limits: { maxBridgeFraction: 0.15, minStartDistance: 6, maxDeadEnds: 0 },
  },
  expert: {
    tree: "kruskal",
    extraEdgeChance: 0.25,
    limits: { maxBridgeFraction: 0.1, minStartDistance: 6, maxDeadEnds: 0 },
  },
  hubs: {
    tree: "dfs",
    extraEdgeChance: 0.15,
    limits: { maxBridgeFraction: 0.15, minStartDistance: 6, maxDeadEnds: 0 },
  },
};

/** Quadrant of a cell on a hub board: 0 = north-west, 1 = north-east, 2 = south-west, 3 = south-east. */
export function hubQuadrant(b: { width: number; height: number }, cell: number): number {
  const x = cell % b.width;
  const y = Math.floor(cell / b.width);
  return (y >= b.height / 2 ? 2 : 0) + (x >= b.width / 2 ? 1 : 0);
}

/**
 * Board standard 2 (decision 0019, docs/canonical-rules.md "Legal boards"): what every board of a style must have,
 * stated for the 8x8 panel and scaled by area for other sizes. Ranges are inclusive.
 */
const STANDARD_2: Record<BoardComplexity, { junctions: [number, number]; loops: [number, number] }> = {
  beginner: { junctions: [8, 24], loops: [5, 13] },
  advanced: { junctions: [16, 34], loops: [9, 19] },
  expert: { junctions: [24, 44], loops: [15, 27] },
  hubs: { junctions: [14, 34], loops: [9, 19] },
};
const STANDARD_2_MIN_START_DISTANCE = 8;

/** The legal-board limits for a style under a board standard (default: the current one) and panel size. */
export function complexityLimits(
  c: BoardComplexity,
  standard: BoardStandardVersion = BOARD_STANDARD_VERSION,
  dims: { width: number; height: number } = { width: 8, height: 8 },
): ValidationLimits {
  const base = PROFILES[c].limits;
  if (standard === 1) return base;
  const scale = (dims.width * dims.height) / 64;
  const band = ([lo, hi]: [number, number]): [number, number] => [Math.round(lo * scale), Math.round(hi * scale)];
  return {
    ...base,
    minStartDistance: Math.max(base.minStartDistance, Math.round(STANDARD_2_MIN_START_DISTANCE * Math.sqrt(scale))),
    junctions: band(STANDARD_2[c].junctions),
    loops: band(STANDARD_2[c].loops),
    startsInOwnHalf: true,
  };
}

const MAX_ATTEMPTS = 200;
export const MAX_UINT32 = 0xffffffff;
/** Board seeds are unsigned 32-bit integers everywhere (generator, URLs, replays). */
export const isUint32 = (x: unknown): x is number =>
  Number.isInteger(x) && (x as number) >= 0 && (x as number) <= MAX_UINT32;

/**
 * Generate a single-panel path network that is reproducible from `seed`, fully connected,
 * reciprocal, 180-degree rotationally symmetric (fairness model, spec 10.1) and free of dead ends.
 */
export function generateBoard(seed: number, opts: GeneratorOptions = {}): Board {
  const width = opts.width ?? 8;
  const height = opts.height ?? 8;
  const complexity = opts.complexity ?? "advanced";
  if (!isUint32(seed)) throw new RangeError(`board seed must be an integer from 0 to ${MAX_UINT32}, got ${seed}`);
  if (!Object.hasOwn(PROFILES, complexity)) throw new RangeError(`unknown board complexity ${String(complexity)}`);
  const standard = opts.standard ?? BOARD_STANDARD_VERSION;
  if (standard !== 1 && standard !== 2) throw new RangeError(`unknown board standard ${String(standard)}`);
  if (width < 4 || height < 4) throw new Error("panels must be at least 4x4");
  if ((width * height) % 2 !== 0) throw new Error("panel must have an even number of cells for 180-degree symmetry");
  if (complexity === "hubs" && (width % 2 !== 0 || height % 2 !== 0))
    throw new Error("hub boards need an even width and height");
  const profile = PROFILES[complexity];
  const limits = complexityLimits(complexity, standard, { width, height });
  const versions = GENERATOR_VERSIONS[standard];
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const rng = createRng(deriveSeed(seed, attempt));
    const board =
      complexity === "hubs"
        ? buildHubCandidate(rng, seed, width, height, profile)
        : buildCandidate(rng, seed, width, height, complexity, profile);
    if (board && validateBoard(board, limits).ok)
      return { ...board, generatorVersion: complexity === "hubs" ? versions.hubs : versions.braid };
  }
  throw new Error(`could not generate a valid ${complexity} board for seed ${seed}`);
}

/** Salt for deriving each panel's seed from a field seed. */
const PANEL_SALT = 0x70616e00;

/**
 * A multi-panel field (decision 0024): `panels` legal boards side by side, each drawn from its own seed derived
 * from `seed`, so one field seed still reproduces the whole field. Each panel is 180-degree symmetric on its own.
 */
export function generateField(seed: number, panels: number, opts: GeneratorOptions = {}): Board {
  if (!isUint32(seed)) throw new RangeError(`board seed must be an integer from 0 to ${MAX_UINT32}, got ${seed}`);
  if (!Number.isInteger(panels) || panels < 2 || panels > 3) throw new RangeError("a field has 2 or 3 panels");
  const boards = Array.from({ length: panels }, (_, i) => generateBoard(deriveSeed(seed, PANEL_SALT + i), opts));
  return combinePanels(boards, seed, `field${panels}:${(boards[0] as Board).generatorVersion}`);
}

/** The board a match under `rules` is played on: a single panel, or a field of `rules.panels` panels. */
export function generateMatchBoard(
  rules: { readonly panels?: number },
  seed: number,
  opts: GeneratorOptions = {},
): Board {
  const panels = rules.panels ?? 1;
  return panels === 1 ? generateBoard(seed, opts) : generateField(seed, panels, opts);
}

type Edge = readonly [number, number, Direction]; // cell a, cell b, direction from a to b

function buildCandidate(
  rng: Rng,
  seed: number,
  width: number,
  height: number,
  complexity: BoardComplexity,
  profile: ComplexityProfile,
): Board | null {
  const dims = { width, height };
  const n = width * height;
  const masks = new Array<number>(n).fill(0);

  // Group every grid edge with its 180-degree twin so the board stays symmetric.
  const groups: Edge[][] = [];
  const seen = new Set<string>();
  const key = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);
  for (let c = 0; c < n; c++) {
    for (const d of [Dir.E, Dir.S] as const) {
      const nb = gridNeighbor(dims, c, d);
      if (nb < 0 || seen.has(key(c, nb))) continue;
      const rc = rotateCell180(dims, c);
      const rnb = rotateCell180(dims, nb);
      const group: Edge[] = [[c, nb, d]];
      seen.add(key(c, nb));
      if (!seen.has(key(rc, rnb))) {
        group.push([rc, rnb, opposite(d)]);
        seen.add(key(rc, rnb));
      }
      groups.push(group);
    }
  }
  rng.shuffle(groups);

  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x] as number] as number;
      x = parent[x] as number;
    }
    return x;
  };
  const open = (e: Edge) => {
    const [a, b, d] = e;
    masks[a] = (masks[a] as number) | d;
    masks[b] = (masks[b] as number) | opposite(d);
    parent[find(a)] = find(b);
  };

  if (profile.tree === "dfs") carveSymmetricDfs(rng, dims, groups, open, find);

  // Symmetric randomized Kruskal: completes a connected spanning structure (and, after a DFS carve,
  // joins the carved half to its mirror image).
  const unused: Edge[][] = [];
  for (const g of groups) {
    if (g.some(([a, b]) => find(a) !== find(b))) g.forEach(open);
    else unused.push(g);
  }
  // Extra loops for alternative routes, scaled by complexity.
  const remaining: Edge[][] = [];
  for (const g of unused) {
    if (rng.next() < profile.extraEdgeChance) g.forEach(open);
    else remaining.push(g);
  }
  // Braid: remove dead ends by opening a symmetric edge from each one, preferring low-degree neighbours
  // so that beginner boards keep long corridors.
  const board = (): Board => ({
    width,
    height,
    masks: [...masks],
    starts: [0, n - 1],
    seed,
    generatorVersion: GENERATOR_VERSION,
    complexity,
  });
  for (let c = 0; c < n; c++) {
    if (degree(board(), c) !== 1) continue;
    const options = remaining.filter((g) => g.some(([a, b]) => a === c || b === c));
    if (options.length === 0) return null;
    options.sort((g1, g2) => otherDegree(masks, g1, c) - otherDegree(masks, g2, c));
    const best = otherDegree(masks, options[0] as Edge[], c);
    const ties = options.filter((g) => otherDegree(masks, g, c) === best);
    const pick = ties[rng.int(ties.length)] as Edge[];
    pick.forEach(open);
    remaining.splice(remaining.indexOf(pick), 1);
  }

  const candidate = board();
  const starts = chooseStarts(rng, candidate, profile.limits.minStartDistance);
  if (!starts) return null;
  return { ...candidate, starts };
}

function otherDegree(masks: number[], group: Edge[], cell: number): number {
  const e = group.find(([a, b]) => a === cell || b === cell) as Edge;
  const other = e[0] === cell ? e[1] : e[0];
  const m = masks[other] as number;
  return (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1) + ((m >> 3) & 1);
}

/** Blue starts in the southern half; Amber at the 180-degree image. */
function chooseStarts(rng: Rng, b: Board, minDistance: number): [number, number] | null {
  const candidates: number[] = [];
  for (let c = 0; c < cellCount(b); c++) {
    const { y } = xy(b, c);
    if (y < b.height - 3 || degree(b, c) < 2) continue;
    const r = rotateCell180(b, c);
    const dist = distancesFrom(b, c)[r] ?? -1;
    if (dist >= minDistance) candidates.push(c);
  }
  if (candidates.length === 0) return null;
  const s = candidates[rng.int(candidates.length)] as number;
  return [s, rotateCell180(b, s)];
}

/**
 * Symmetric depth-first carve: each step opens an edge and its 180-degree twin, so the cell and
 * its mirror are visited together. Produces long corridors with few junctions.
 */
function carveSymmetricDfs(
  rng: Rng,
  dims: { width: number; height: number },
  groups: Edge[][],
  open: (e: Edge) => void,
  find: (x: number) => number,
): void {
  const n = dims.width * dims.height;
  const groupOf = new Map<string, Edge[]>();
  for (const g of groups) for (const [a, b] of g) groupOf.set(a < b ? `${a}-${b}` : `${b}-${a}`, g);
  const visited = new Array<boolean>(n).fill(false);
  const start = rng.int(n);
  visited[start] = visited[rotateCell180(dims, start)] = true;
  const stack = [start];
  while (stack.length > 0) {
    const c = stack[stack.length - 1] as number;
    const options = [Dir.N, Dir.E, Dir.S, Dir.W]
      .map((d) => gridNeighbor(dims, c, d))
      .filter((nb) => nb >= 0 && !visited[nb]);
    if (options.length === 0) {
      stack.pop();
      continue;
    }
    const nb = options[rng.int(options.length)] as number;
    const g = groupOf.get(c < nb ? `${c}-${nb}` : `${nb}-${c}`) as Edge[];
    if (g.some(([a, b]) => find(a) !== find(b))) g.forEach(open);
    visited[nb] = visited[rotateCell180(dims, nb)] = true;
    stack.push(nb);
  }
}

/**
 * Hub board (experimental): each quadrant is carved on its own (symmetric DFS, extra loops, braided), then the
 * quadrants are joined by exactly one gate edge between north-west and north-east, one between north-west and
 * south-west, and their 180-degree images. Every quadrant therefore has two gates, and holding a gate guards a
 * whole side of a quadrant. Blue starts in a southern quadrant, Amber in the opposite one.
 */
function buildHubCandidate(rng: Rng, seed: number, width: number, height: number, profile: ComplexityProfile) {
  const dims = { width, height };
  const n = width * height;
  const masks = new Array<number>(n).fill(0);
  const q = (c: number) => hubQuadrant(dims, c);
  const inner: Edge[][] = [];
  const gatesNorth: Edge[][] = []; // north-west to north-east (image: south-east to south-west)
  const gatesWest: Edge[][] = []; // north-west to south-west (image: south-east to north-east)
  const seen = new Set<string>();
  const key = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);
  for (let c = 0; c < n; c++) {
    for (const d of [Dir.E, Dir.S] as const) {
      const nb = gridNeighbor(dims, c, d);
      if (nb < 0 || seen.has(key(c, nb))) continue;
      const rc = rotateCell180(dims, c);
      const rnb = rotateCell180(dims, nb);
      const group: Edge[] = [[c, nb, d]];
      seen.add(key(c, nb));
      if (!seen.has(key(rc, rnb))) {
        group.push([rc, rnb, opposite(d)]);
        seen.add(key(rc, rnb));
      }
      if (q(c) === q(nb)) inner.push(group);
      else if (q(c) === 0 && q(nb) === 1) gatesNorth.push(group);
      else if (q(c) === 0 && q(nb) === 2) gatesWest.push(group);
    }
  }
  rng.shuffle(inner);
  const open = (e: Edge) => {
    const [a, b, d] = e;
    masks[a] = (masks[a] as number) | d;
    masks[b] = (masks[b] as number) | opposite(d);
  };
  // Symmetric DFS inside the north-west and north-east quadrants; their images carve the southern two.
  const groupOf = new Map<string, Edge[]>();
  for (const g of inner) for (const [a, b] of g) groupOf.set(key(a, b), g);
  const visited = new Array<boolean>(n).fill(false);
  const used = new Set<Edge[]>();
  for (const quadrant of [0, 1]) {
    const cells = [...Array(n).keys()].filter((c) => q(c) === quadrant);
    const start = cells[rng.int(cells.length)] as number;
    visited[start] = visited[rotateCell180(dims, start)] = true;
    const stack = [start];
    while (stack.length > 0) {
      const c = stack[stack.length - 1] as number;
      const options = [Dir.N, Dir.E, Dir.S, Dir.W]
        .map((d) => gridNeighbor(dims, c, d))
        .filter((nb) => nb >= 0 && q(nb) === quadrant && !visited[nb]);
      if (options.length === 0) {
        stack.pop();
        continue;
      }
      const nb = options[rng.int(options.length)] as number;
      const g = groupOf.get(key(c, nb)) as Edge[];
      g.forEach(open);
      used.add(g);
      visited[nb] = visited[rotateCell180(dims, nb)] = true;
      stack.push(nb);
    }
  }
  const remaining: Edge[][] = [];
  for (const g of inner) {
    if (used.has(g)) continue;
    if (rng.next() < profile.extraEdgeChance) g.forEach(open);
    else remaining.push(g);
  }
  (gatesNorth[rng.int(gatesNorth.length)] as Edge[]).forEach(open);
  (gatesWest[rng.int(gatesWest.length)] as Edge[]).forEach(open);
  const board = (): Board => ({
    width,
    height,
    masks: [...masks],
    starts: [0, n - 1],
    seed,
    generatorVersion: HUB_GENERATOR_VERSION,
    complexity: "hubs",
  });
  // Braid dead ends with edges inside their own quadrant, so the gates stay the only way between quadrants.
  for (let c = 0; c < n; c++) {
    if (degree(board(), c) !== 1) continue;
    const options = remaining.filter((g) => g.some(([a, b]) => a === c || b === c));
    if (options.length === 0) return null;
    options.sort((g1, g2) => otherDegree(masks, g1, c) - otherDegree(masks, g2, c));
    const best = otherDegree(masks, options[0] as Edge[], c);
    const ties = options.filter((g) => otherDegree(masks, g, c) === best);
    const pick = ties[rng.int(ties.length)] as Edge[];
    pick.forEach(open);
    remaining.splice(remaining.indexOf(pick), 1);
  }
  const candidate = board();
  const starts = chooseStarts(rng, candidate, profile.limits.minStartDistance);
  if (!starts) return null;
  return { ...candidate, starts };
}
