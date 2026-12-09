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
    "Steal first",
    "Remember: taking one of Amber's squares counts double. You gain one and Amber loses one.",
    "Pick the way that takes the most of Amber's squares.",
    "Count the orange squares on each way, not just the empty ones.",
    106,
    416,
    { kind: "gainMargin", ticks: 150, atLeast: 2 },
    "416:d911cfe4ec1c0fd9",
  ),
  lesson(
    "reach",
    "Who gets there first",
    "Before you go, look at Amber's piece. Squares near it will soon be Amber's, so race to the ones you can reach first.",
    "Pick a way that gets you ahead, not a way Amber gets to first.",
    "The longest run of empty squares is not always best. Watch where Amber can get first.",
    103,
    304,
    { kind: "gainMargin", ticks: 150, atLeast: 1 },
    "304:46d4f4010534ed00",
  ),
  lesson(
    "walls",
    "Be a wall",
    "Two pieces can never share a square. If your piece stands in a narrow path, Amber cannot get through.",
    "Keep the five outlined squares cyan for a few seconds.",
    "Sometimes the best move is not to move. Space (or Hold) keeps your piece where it is.",
    112,
    784,
    { kind: "keepSquares", cells: [62, 61, 60, 59, 51], ticks: 150 },
    "784:4f2abfc609acaa5e",
  ),
  lesson(
    "raid-or-guard",
    "Raid or guard?",
    "Standing guard saves your squares, but a piece standing still claims nothing. Often a raid wins more than it lets Amber take.",
    "Get further ahead of Amber.",
    "Staying here saves your squares. Is that worth more than what a raid would take?",
    109,
    581,
    { kind: "gainMargin", ticks: 150, atLeast: 4 },
    "581:9379827ff48f3452",
  ),
  lesson(
    "mark",
    "Follow Amber",
    "The best defence is to stay close to Amber's piece. Block its paths and take squares back right behind it.",
    "Get further ahead of Amber.",
    "A long run of empty squares is tempting. Where will Amber's piece be while you run?",
    151,
    436,
    { kind: "gainMargin", ticks: 150, atLeast: 4 },
    "436:a9bc8d6497fb4af9",
  ),
  lesson(
    "both",
    "Attack and defend at once",
    "Strong players do both: take Amber's squares on a way that keeps your piece close to Amber's.",
    "Get further ahead of Amber.",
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
