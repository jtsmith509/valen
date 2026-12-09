import {
  type ArcadeRules,
  type ArcadeState,
  type Command,
  canonicalState,
  createMatch,
  Dir,
  dominanceCellsFor,
  exits,
  generateBoard,
  getRuleset,
  MICRO_RULES_V0_1,
  mirrorState,
  type PlayerId,
  pieceOf,
  stateHash,
  stepMatch,
} from "@valen/engine";
import { describe, expect, it } from "vitest";
import { corridor } from "../../engine/test/helpers.js";
import { type AiProfile, ArcadeAi, aiProfile, STYLE_PROFILES, styleProfile } from "../src/index.js";

/** Final-state digests recorded before the defence term existed: existing profiles must play exactly as before. */
/** The five menu levels as they were when the golden hashes were recorded (before decision 0020 added two). */
const ORIGINAL_LEVELS = ["beginner", "novice", "intermediate", "advanced", "expert"];

const GOLDEN: readonly (readonly [string, number, string])[] = [
  ["beginner", 1, "1500:f7eca9b26d57a227"],
  ["beginner", 2, "1177:099a10c4bf317c32"],
  ["beginner", 3, "1500:987d58702050a89b"],
  ["beginner", 4, "1271:5a789d8591e7d064"],
  ["novice", 1, "1500:42503d47642a2aad"],
  ["novice", 2, "1500:cf6021fb15cc7d63"],
  ["novice", 3, "1500:88ac75d281555277"],
  ["novice", 4, "1375:e2dc63493ec05459"],
  ["intermediate", 1, "1500:b9f5a2c2d5c6918a"],
  ["intermediate", 2, "1500:aef4c9d6a21c90c6"],
  ["intermediate", 3, "1500:a10aaa99dfa9b677"],
  ["intermediate", 4, "1500:4f6016904bee1570"],
  ["advanced", 1, "1087:d402e3ec1b3bb636"],
  ["advanced", 2, "1500:ba75d888d6b904fb"],
  ["advanced", 3, "1500:6fde221178b2b458"],
  ["advanced", 4, "1500:5b44ac21e9d81c9f"],
  ["expert", 1, "1095:ed205eef7634ed5b"],
  ["expert", 2, "1500:f774ffc123dea153"],
  ["expert", 3, "1500:90f442225d30c09b"],
  ["expert", 4, "1500:8f309f4daa16f642"],
];

function play(seed: number, a: AiProfile, b: AiProfile, ticks: number, sa = seed * 3 + 1, sb = seed * 3 + 2) {
  const s = createMatch(MICRO_RULES_V0_1, generateBoard(seed), { durationTicks: ticks });
  const x = new ArcadeAi(0, a, sa);
  const y = new ArcadeAi(1, b, sb);
  while (!s.result) stepMatch(s, [x.think(s), y.think(s)] as [Command[], Command[]]);
  return s;
}

/** BFS steps from a cell along paths. */
function steps(s: ArcadeState, from: number): number[] {
  const d = new Array<number>(s.owner.length).fill(99);
  d[from] = 0;
  const q = [from];
  for (let i = 0; i < q.length; i++) {
    const c = q[i] as number;
    for (const dir of exits(s.board, c)) {
      const n = dir === 1 ? c - s.board.width : dir === 4 ? c + s.board.width : dir === 2 ? c + 1 : c - 1;
      if ((d[n] as number) > (d[c] as number) + 1) {
        d[n] = (d[c] as number) + 1;
        q.push(n);
      }
    }
  }
  return d;
}

/** Average number of the player's squares the opponent is strictly closer to, sampled every 25 ticks. */
function meanExposure(seed: number, me: AiProfile, opp: AiProfile): number {
  const s = createMatch(MICRO_RULES_V0_1, generateBoard(seed), { durationTicks: 3000 });
  const x = new ArcadeAi(0, me, seed * 3 + 1);
  const y = new ArcadeAi(1, opp, seed * 3 + 2);
  let total = 0;
  let samples = 0;
  while (!s.result) {
    stepMatch(s, [x.think(s), y.think(s)] as [Command[], Command[]]);
    if (s.tick % 25 === 0) {
      const mine = steps(s, pieceOf(s, 0 as PlayerId).cell);
      const theirs = steps(s, pieceOf(s, 1 as PlayerId).cell);
      s.owner.forEach((o, c) => {
        if (o === 0 && (theirs[c] as number) < (mine[c] as number)) total++;
      });
      samples++;
    }
  }
  return total / samples;
}

describe("AI styles", () => {
  it("leaves the existing profiles' play unchanged", () => {
    for (const [id, seed, hash] of GOLDEN) {
      const s = play(seed, aiProfile(id), aiProfile(ORIGINAL_LEVELS[seed % 5] as string), 1500);
      expect(`${id} ${seed} ${stateHash(s)}`).toBe(`${id} ${seed} ${hash}`);
    }
  });

  it("offers defender, raider and balanced at one shared skill level", () => {
    expect(STYLE_PROFILES.map((p) => p.id)).toEqual(["defender", "raider", "balanced", "interceptor"]);
    for (const p of STYLE_PROFILES) {
      expect(p.reactionTicks).toBe(8);
      expect(p.horizon).toBe(3);
      expect(p.blunderRate).toBe(0.03);
    }
    expect(styleProfile("defender").defendWeight).toBeGreaterThan(styleProfile("balanced").defendWeight ?? 0);
    expect(styleProfile("raider").defendWeight ?? 0).toBe(0);
    expect(styleProfile("raider", { reactionTicks: 14 }).reactionTicks).toBe(14);
  });

  it.each(["defender", "raider", "balanced", "interceptor"])(
    "%s makes mirrored decisions in mirrored positions",
    (id) => {
      const p = styleProfile(id);
      for (const seed of [5, 6]) {
        const x = play(seed, p, aiProfile("intermediate"), 1500, 11, 12);
        const s = createMatch(MICRO_RULES_V0_1, generateBoard(seed), { durationTicks: 1500 });
        const a = new ArcadeAi(0, aiProfile("intermediate"), 12);
        const b = new ArcadeAi(1, p, 11);
        while (!s.result) stepMatch(s, [a.think(s), b.think(s)] as [Command[], Command[]]);
        expect(canonicalState(mirrorState(x))).toBe(canonicalState(s));
      }
    },
  );

  it("the defender leaves fewer of its squares exposed than the raider", () => {
    const seeds = [1, 2, 3, 4, 5, 6, 7, 8];
    const opp = aiProfile("intermediate");
    const avg = (p: AiProfile) => seeds.reduce((t, sd) => t + meanExposure(sd, p, opp), 0) / seeds.length;
    expect(avg(styleProfile("defender"))).toBeLessThan(avg(styleProfile("raider")));
  });
});

describe("AI under guard zones", () => {
  const sharp: AiProfile = {
    id: "sharp",
    label: "sharp",
    reactionTicks: 0,
    horizon: 1,
    blunderRate: 0,
    buffersTurns: true,
    enemyWeight: 1.4,
  };
  function firstMove(key: string): Command[] {
    const b = corridor(8, [3, 7]);
    const r = getRuleset(key) as ArcadeRules;
    const s = createMatch({ ...r, dominanceCells: dominanceCellsFor(8) }, b);
    s.owner[0] = 0;
    s.owner[5] = 1;
    s.owner[6] = 1;
    s.counts[0]++;
    s.counts[1] += 2;
    return new ArcadeAi(0, sharp, 1).think(s);
  }
  it("raids enemy squares when nothing guards them", () => {
    expect(firstMove("micro@0.1.0")).toEqual([{ type: "move", dir: Dir.E }]);
  });
  it("does not value enemy squares the opposing piece guards", () => {
    expect(firstMove("micro-guard2@0.1.0")).toEqual([{ type: "move", dir: Dir.W }]);
  });
});

describe("interceptor style", () => {
  it("stays closer to the opposing piece than the raider does", () => {
    const opp = aiProfile("intermediate");
    const meanGap = (p: AiProfile) => {
      let total = 0;
      let n = 0;
      for (const seed of [1, 2, 3, 4, 5, 6]) {
        const s = createMatch(MICRO_RULES_V0_1, generateBoard(seed), { durationTicks: 2000 });
        const x = new ArcadeAi(0, p, seed * 3 + 1);
        const y = new ArcadeAi(1, opp, seed * 3 + 2);
        while (!s.result) {
          stepMatch(s, [x.think(s), y.think(s)] as [Command[], Command[]]);
          if (s.tick % 25 === 0) {
            total += steps(s, pieceOf(s, 0).cell)[pieceOf(s, 1).cell] as number;
            n++;
          }
        }
      }
      return total / n;
    };
    expect(meanGap(styleProfile("interceptor"))).toBeLessThan(meanGap(styleProfile("raider")) - 0.5);
  });
});

describe("ArcadeAi.clone", () => {
  it("continues exactly as the original would", () => {
    const s = createMatch(MICRO_RULES_V0_1, generateBoard(9), { durationTicks: 1200 });
    const a = new ArcadeAi(0, aiProfile("intermediate"), 3);
    const b = new ArcadeAi(1, aiProfile("intermediate"), 4);
    for (let i = 0; i < 300; i++) stepMatch(s, [a.think(s), b.think(s)] as [Command[], Command[]]);
    const s2 = JSON.parse(JSON.stringify(s));
    const a2 = a.clone();
    const b2 = b.clone();
    while (!s.result) {
      stepMatch(s, [a.think(s), b.think(s)] as [Command[], Command[]]);
      stepMatch(s2, [a2.think(s2), b2.think(s2)] as [Command[], Command[]]);
    }
    expect(stateHash(s2)).toBe(stateHash(s));
  });
});
