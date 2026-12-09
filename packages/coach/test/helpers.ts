import { type Board, cellCount, createMatch, dominanceCellsFor, MICRO_RULES_V0_1 } from "@valen/engine";

/** A standard-rules match on a small test panel (dominance threshold scaled to the panel). */
export const smallMatch = (b: Board) =>
  createMatch({ ...MICRO_RULES_V0_1, dominanceCells: dominanceCellsFor(cellCount(b)) }, b);
