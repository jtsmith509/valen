/** Path direction bitmask: North = 1, East = 2, South = 4, West = 8 (spec 7.2). */
export const Dir = {
  N: 1,
  E: 2,
  S: 4,
  W: 8,
} as const;
export type Direction = (typeof Dir)[keyof typeof Dir];

export const ALL_DIRECTIONS: readonly Direction[] = [Dir.N, Dir.E, Dir.S, Dir.W];

export function opposite(d: Direction): Direction {
  switch (d) {
    case Dir.N:
      return Dir.S;
    case Dir.S:
      return Dir.N;
    case Dir.E:
      return Dir.W;
    case Dir.W:
      return Dir.E;
  }
}

/** Grid delta for a direction. y grows downward (row 0 is the top / north edge). */
export function delta(d: Direction): { dx: number; dy: number } {
  switch (d) {
    case Dir.N:
      return { dx: 0, dy: -1 };
    case Dir.S:
      return { dx: 0, dy: 1 };
    case Dir.E:
      return { dx: 1, dy: 0 };
    case Dir.W:
      return { dx: -1, dy: 0 };
  }
}

/** 180-degree rotation of a direction. */
export const rotate180 = opposite;

export function directionsIn(mask: number): Direction[] {
  return ALL_DIRECTIONS.filter((d) => (mask & d) !== 0);
}

export function popcount4(mask: number): number {
  return (mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1) + ((mask >> 3) & 1);
}
