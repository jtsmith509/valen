import {
  type ArcadeState,
  type Board,
  type Command,
  canonicalState,
  createMatch,
  Dir,
  type Direction,
  exits,
  generateBoard,
  MICRO_RULES_V0_1,
  mirrorState,
  opposite,
  pieceOf,
  RULESETS,
  slidePath,
  stepMatch,
} from "@valen/engine";
import { describe, expect, it } from "vitest";
import { AI_PROFILES, type AiProfile, ArcadeAi, aiProfile, resolveAiProfileId } from "../src/index.js";

function playAiMatch(seed: number, cyan: string, amber: string): ArcadeState {
  const s = createMatch(MICRO_RULES_V0_1, generateBoard(seed));
  const a = new ArcadeAi(0, aiProfile(cyan), seed * 2 + 1);
  const b = new ArcadeAi(1, aiProfile(amber), seed * 2 + 2);
  while (!s.result) stepMatch(s, [a.think(s), b.think(s)] as [Command[], Command[]]);
  return s;
}

/** Independent legality predicate for what an AI may send, given the state it saw. */
function illegal(s: ArcadeState, player: 0 | 1, cmd: Command): string | null {
  if (cmd.type !== "move") return `unexpected ${cmd.type}`;
  const pc = pieceOf(s, player);
  if (pc.heading === null) return exits(s.board, pc.cell).includes(cmd.dir) ? null : "no exit that way";
  if (cmd.dir === opposite(pc.heading)) return "reverses mid-slide";
  const site = slidePath(s.board, pc.cell, pc.heading).at(-1);
  if (site !== undefined && exits(s.board, site).includes(cmd.dir)) return null;
  // Under a two-turn queue, a second command is for the junction after the queued turn.
  if (site !== undefined && (s.rules.turnQueue ?? 1) >= 2 && pc.buffered !== null) {
    const site2 = slidePath(s.board, site, pc.buffered).at(-1);
    if (site2 !== undefined && exits(s.board, site2).includes(cmd.dir)) return null;
  }
  return "turn not available at the next junction";
}

describe("Arcade AI", () => {
  it("only emits legal commands, never mutates the state it reads, and finishes every match", () => {
    for (const rules of Object.values(RULESETS))
      for (const p of AI_PROFILES) {
        const s = createMatch(rules, generateBoard(11));
        const ais = [new ArcadeAi(0, p, 1), new ArcadeAi(1, p, 2)] as const;
        let commands = 0;
        while (!s.result) {
          const before = canonicalState(s);
          const inputs = [ais[0].think(s), ais[1].think(s)] as [Command[], Command[]];
          expect(canonicalState(s)).toBe(before);
          for (const pl of [0, 1] as const)
            for (const c of inputs[pl]) {
              const why = illegal(s, pl, c);
              if (why) throw new Error(`${p.id} player ${pl} at tick ${s.tick}: ${why}`);
              commands++;
            }
          stepMatch(s, inputs);
        }
        expect(commands).toBeGreaterThan(20);
        expect(s.stats[0].traversals).toBeGreaterThan(50);
      }
  });

  it("claims a meaningful share of the board", () => {
    const s = playAiMatch(5, "intermediate", "intermediate");
    expect(s.counts[0] + s.counts[1]).toBeGreaterThan(40);
  });

  it("stronger profiles beat beginner most of the time (sides swapped)", () => {
    let wins = 0;
    let games = 0;
    for (let seed = 0; seed < 10; seed++) {
      const x = playAiMatch(seed, "advanced", "beginner");
      const y = playAiMatch(seed, "beginner", "advanced");
      wins += (x.result?.winner === 0 ? 1 : 0) + (y.result?.winner === 1 ? 1 : 0);
      games += 2;
    }
    expect(wins / games).toBeGreaterThan(0.7);
  });

  it("is deterministic for a given seed", () => {
    const a = playAiMatch(3, "expert", "novice");
    const b = playAiMatch(3, "expert", "novice");
    expect(canonicalState(a)).toBe(canonicalState(b));
  });

  it("makes mirrored decisions in mirrored positions (swap sides and seeds: the mirrored game)", () => {
    for (const seed of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
      for (const [pa, pb] of [
        ["expert", "beginner"],
        ["advanced", "intermediate"],
        ["novice", "novice"],
      ] as const) {
        const board = generateBoard(seed);
        const rules = Object.values(RULESETS)[seed % Object.keys(RULESETS).length]!;
        const x = createMatch(rules, board);
        const y = createMatch(rules, board);
        const xa = [new ArcadeAi(0, aiProfile(pa), 100 + seed), new ArcadeAi(1, aiProfile(pb), 200 + seed)];
        const ya = [new ArcadeAi(0, aiProfile(pb), 200 + seed), new ArcadeAi(1, aiProfile(pa), 100 + seed)];
        while (!x.result) {
          stepMatch(x, [xa[0]!.think(x), xa[1]!.think(x)]);
          stepMatch(y, [ya[0]!.think(y), ya[1]!.think(y)]);
          if (canonicalState(mirrorState(x)) !== canonicalState(y))
            throw new Error(`seed ${seed} ${pa}/${pb}: games diverge from mirror at tick ${x.tick}`);
        }
      }
    }
  });

  it("keeps a decision's deadline through forced corners (regression)", () => {
    // 4x2 panel. Cyan starts at (0,1) = 4: east into the corner (1,1) = 5, north into the corner
    // (1,0) = 1, then east to the junction (2,0) = 2, which has exits W, E and S.
    const masks = new Array<number>(8).fill(0);
    const link = (a: number, b: number, d: Direction) => {
      masks[a] = (masks[a] as number) | d;
      masks[b] = (masks[b] as number) | opposite(d);
    };
    link(4, 5, Dir.E);
    link(5, 1, Dir.N);
    link(1, 2, Dir.E);
    link(2, 3, Dir.E);
    link(2, 6, Dir.S);
    link(3, 7, Dir.S);
    link(6, 7, Dir.E);
    const board: Board = {
      width: 4,
      height: 2,
      masks,
      starts: [4, 7],
      seed: 0,
      generatorVersion: "test",
      complexity: "beginner",
    };
    const rules = { ...MICRO_RULES_V0_1, dominanceCells: 8 };
    const T = rules.traversalTicks;
    // Latency 14: the junction becomes the decision site when Cyan sets off (tick ~11) and Cyan reaches
    // it about 3 squares later (~29). Restarting the clock at either corner would make it stop there.
    const profile: AiProfile = { ...aiProfile("advanced"), reactionTicks: 14, blunderRate: 0 };
    const s = createMatch(rules, board);
    const ai = new ArcadeAi(0, profile, 3);
    let stoppedAtJunction = false;
    for (let t = 0; t < 14 + 5 * T && !s.result; t++) {
      stepMatch(s, [ai.think(s), []]);
      if (s.events.some((e) => e.type === "stopped" && e.cell === 2)) stoppedAtJunction = true;
    }
    expect(stoppedAtJunction).toBe(false);
    expect([3, 6, 7]).toContain(pieceOf(s, 0).cell); // went through the junction
  });

  it("never acts on a decision before its latency has elapsed", () => {
    for (const reactionTicks of [0, 5, 12, 25]) {
      const profile: AiProfile = { ...aiProfile("advanced"), reactionTicks, blunderRate: 0 };
      const s = createMatch(MICRO_RULES_V0_1, generateBoard(7));
      const ai = new ArcadeAi(0, profile, 9);
      let onset = 0;
      let site = -1;
      while (!s.result && s.tick < 3000) {
        const pc = pieceOf(s, 0);
        const now = pc.heading === null ? pc.cell : (slidePath(s.board, pc.cell, pc.heading).at(-1) ?? -1);
        if (now !== site) {
          site = now;
          onset = s.tick;
        }
        const cmds = ai.think(s);
        if (cmds.length && s.tick - onset < reactionTicks)
          throw new Error(`latency ${reactionTicks}: acted ${s.tick - onset} ticks after the decision appeared`);
        stepMatch(s, [cmds, []]);
      }
    }
  });

  it("resolves unknown difficulty ids to the profile actually used", () => {
    expect(resolveAiProfileId("expert")).toBe("expert");
    expect(resolveAiProfileId("godlike")).toBe("intermediate");
    expect(aiProfile("godlike").id).toBe("intermediate");
  });

  it("judges shield expiry at when it can actually arrive, decision latency included", () => {
    // Corridor 0-1-2-3. Cyan stopped at 1, Amber at 3. Square 0 is Amber's, claimed at tick 0 and shielded
    // until tick 75; square 2 is neutral. At tick 60 with a 25-tick latency, Cyan cannot move before tick 85,
    // when the shield has expired, so reclaiming square 0 (worth more than neutral) is the better plan.
    const masks = [Dir.E, Dir.E | Dir.W, Dir.E | Dir.W, Dir.W];
    const board: Board = {
      width: 4,
      height: 1,
      masks,
      starts: [1, 3],
      seed: 0,
      generatorVersion: "test",
      complexity: "beginner",
    };
    const rules = { ...RULESETS["micro-shield@0.1.0"]!, dominanceCells: 4 };
    const s = createMatch(rules, board);
    s.tick = 60;
    s.owner[0] = 1;
    s.claimedAt[0] = 0;
    s.counts = [1, 2];
    const profile: AiProfile = {
      ...aiProfile("advanced"),
      reactionTicks: 25,
      horizon: 1,
      blunderRate: 0,
      enemyWeight: 1.4,
    };
    const ai = new ArcadeAi(0, profile, 1);
    ai.think(s);
    expect((ai as unknown as { decision: { dir: Direction } }).decision.dir).toBe(Dir.W);
  });
});

describe("AI under the decision-density rules", () => {
  it("uses the two-turn queue: it queues a second turn while sliding", () => {
    const s = createMatch(RULESETS["micro-queue2@0.1.0"]!, generateBoard(3));
    const a = new ArcadeAi(0, aiProfile("expert"), 1);
    const b = new ArcadeAi(1, aiProfile("expert"), 2);
    let sawQueued = false;
    while (!s.result) {
      stepMatch(s, [a.think(s), b.think(s)]);
      if (pieceOf(s, 0).queued !== null) sawQueued = true;
    }
    expect(sawQueued).toBe(true);
  });

  it("waits out a grace hold without re-deciding", () => {
    const s = createMatch(RULESETS["micro-grace@0.1.0"]!, generateBoard(3));
    const a = new ArcadeAi(0, { ...aiProfile("advanced"), buffersTurns: false, reactionTicks: 4 }, 1);
    let commandsDuringHolds = 0;
    while (!s.result && s.tick < 2000) {
      const cmds = a.think(s);
      if (pieceOf(s, 0).grace > 0 && pieceOf(s, 0).buffered !== null) commandsDuringHolds += cmds.length;
      stepMatch(s, [cmds, []]);
    }
    expect(commandsDuringHolds).toBe(0);
    expect(s.stats[0].traversals).toBeGreaterThan(50);
  });
});
