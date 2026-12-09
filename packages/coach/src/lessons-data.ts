import type { Lesson } from "./lessons.js";

/** Every lesson: slower pieces, an advanced board, Amber at Novice speed. Positions from the curator (decision 0014). */
function lesson(
  id: string,
  title: string,
  intro: string,
  task: string,
  hint: string,
  seed: number,
  startTick: number,
  objective: Lesson["objective"],
  positionHash: string,
): Lesson {
  return {
    id,
    title,
    intro,
    task,
    hint,
    rules: "micro-slow@0.1.0",
    board: { seed, complexity: "advanced" },
    prelude: {
      cyan: { profile: "intermediate", seed: seed + 1 },
      amber: { profile: "novice", seed: seed + 2 },
      startTick,
    },
    objective,
    positionHash,
  };
}

export const LESSONS: readonly Lesson[] = [
  lesson(
    "swing",
    "Swing",
    "A neutral square moves the score by 1. One of Amber's squares moves it by 2: Amber loses it and you gain it.",
    "Pick the route that improves your lead by at least 2 in the next 3 seconds.",
    "Count Amber's squares on each route, not just the empty ones.",
    106,
    416,
    { kind: "gainMargin", ticks: 150, atLeast: 2 },
    "416:d911cfe4ec1c0fd9",
  ),
  lesson(
    "reach",
    "Reach",
    "A square is yours in the future if your piece can get there before Amber's. The shading shows who gets where first.",
    "Pick a route that keeps Amber from running through your squares: finish the next 3 seconds ahead by at least 1.",
    "The longest run of empty squares is not always best. Watch where Amber can get first.",
    103,
    304,
    { kind: "gainMargin", ticks: 150, atLeast: 1 },
    "304:46d4f4010534ed00",
  ),
  lesson(
    "walls",
    "Walls",
    "A piece cannot enter a square another piece is on. Standing in a corridor blocks it.",
    "Keep the five marked squares for 3 seconds.",
    "Sometimes the best move is not to move.",
    112,
    784,
    { kind: "keepSquares", cells: [62, 61, 60, 59, 51], ticks: 150 },
    "784:4f2abfc609acaa5e",
  ),
  lesson(
    "raid-or-guard",
    "Raid or guard",
    "Guarding saves squares, but a guarding piece scores nothing. A raid can be worth more than what it leaves open.",
    "Improve your lead by at least 4 in the next 3 seconds.",
    "Staying here saves your squares. Is that worth more than what a raid would take?",
    109,
    581,
    { kind: "gainMargin", ticks: 150, atLeast: 4 },
    "581:9379827ff48f3452",
  ),
  lesson(
    "mark",
    "Mark the raider",
    "Defence that pays is marking Amber's piece: stay close, block its corridors and retake right behind it. Guarding your own squares from afar does not.",
    "Improve your lead by at least 4 in the next 3 seconds.",
    "A long run of empty squares is tempting. Where will Amber's piece be while you run?",
    151,
    436,
    { kind: "gainMargin", ticks: 150, atLeast: 4 },
    "436:a9bc8d6497fb4af9",
  ),
  lesson(
    "both",
    "Doing both",
    "Strong players attack and defend at once: raid Amber's squares on a route that keeps your piece close to Amber's.",
    "Improve your lead by at least 4 in the next 3 seconds.",
    "Look for the route that retakes squares and stays near Amber's piece.",
    149,
    496,
    { kind: "gainMargin", ticks: 150, atLeast: 4 },
    "496:93342c52769f98aa",
  ),
];

/** A watched match between two AI players (Cyan and Amber both AI). */
export interface Demo {
  readonly id: string;
  readonly title: string;
  readonly caption: string;
  readonly rules: string;
  readonly board: { readonly seed: number; readonly complexity: "advanced" };
  readonly cyan: { readonly profile: string; readonly seed: number };
  readonly amber: { readonly profile: string; readonly seed: number };
  readonly ticks: number;
}

/** The same defender on the same board, first against a weak player, then against a raider (seed from a search). */
const DEMO_MARK_SEED = 300;
export const DEMOS: readonly Demo[] = [
  {
    id: "defender-vs-beginner",
    title: "Defender vs Beginner",
    caption: "Cyan guards its own ground and passes up raids. Against a weak player that is enough.",
    rules: "micro-slow@0.1.0",
    board: { seed: 207, complexity: "advanced" },
    cyan: { profile: "defender", seed: 208 },
    amber: { profile: "beginner", seed: 209 },
    ticks: 3000,
  },
  {
    id: "defender-vs-raider",
    title: "Defender vs Raider",
    caption: "The same defender against a raider. Guarding scores nothing; the raider keeps taking squares back.",
    rules: "micro-slow@0.1.0",
    board: { seed: 207, complexity: "advanced" },
    cyan: { profile: "defender", seed: 208 },
    amber: { profile: "raider", seed: 209 },
    ticks: 3000,
  },
  {
    id: "marker-vs-raider",
    title: "Raider + marking vs Raider",
    caption: "Cyan raids too, but keeps its piece close to Amber's: it blocks Amber and retakes right behind it.",
    rules: "micro-slow@0.1.0",
    board: { seed: DEMO_MARK_SEED, complexity: "advanced" },
    cyan: { profile: "raider-chase", seed: DEMO_MARK_SEED + 1 },
    amber: { profile: "raider", seed: DEMO_MARK_SEED + 2 },
    ticks: 3000,
  },
];
