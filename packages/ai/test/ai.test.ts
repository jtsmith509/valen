import {
  type ArcadeRules,
  type ArcadeState,
  type Board,
  type Command,
  canonicalState,
  createMatch,
  Dir,
  type Direction,
  exits,
  generateBoard,
  generateMatchBoard,
  MICRO_RULES_V0_1,
  mirrorState,
  opposite,
  pieceOf,
  RULESETS,
  slidePath,
  squareStatus,
  stepMatch,
  ticksToEnter,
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

/**
 * Independent legality predicate for what an AI may send, given the state it saw. A command while sliding is for
 * a specific queue slot (the engine fills the first slot, then under a two-turn queue the second), so it must be
 * a legal exit at that slot's junction, not merely at some junction ahead.
 */
function illegal(s: ArcadeState, player: 0 | 1, cmd: Command): string | null {
  if (cmd.type !== "move") return `unexpected ${cmd.type}`;
  const pc = pieceOf(s, player);
  if (pc.heading === null) return exits(s.board, pc.cell).includes(cmd.dir) ? null : "no exit that way";
  if (cmd.dir === opposite(pc.heading)) return "reverses mid-slide";
  const site = slidePath(s.board, pc.cell, pc.heading).at(-1);
  if (site === undefined) return "no junction ahead";
  const secondSlot = (s.rules.turnQueue ?? 1) >= 2 && pc.buffered !== null;
  if (!secondSlot) return exits(s.board, site).includes(cmd.dir) ? null : "turn not available at the next junction";
  const site2 = slidePath(s.board, site, pc.buffered as Direction).at(-1);
  if (site2 === undefined) return "no junction after the queued turn";
  return exits(s.board, site2).includes(cmd.dir) ? null : "second turn not available at the junction after next";
}

describe("Arcade AI", () => {
  // Every profile under every ruleset, on 30-second matches: long enough for every kind of situation (stops,
  // queues, grace holds, territory events), short enough to keep the suite quick. Directed fixtures elsewhere
  // cover the exact boundaries.
  it.each(Object.keys(RULESETS))("only emits legal commands and never mutates the state it reads under %s", (key) => {
    const rules = RULESETS[key]!;
    for (const p of AI_PROFILES) {
      const s = createMatch(rules, generateMatchBoard(rules, 11), { durationTicks: 1500 });
      const ais = [new ArcadeAi(0, p, 1), new ArcadeAi(1, p, 2)] as const;
      let commands = 0;
      while (!s.result) {
        // Checking for mutation every tick is slow; every 7th tick still covers every kind of situation.
        const before = s.tick % 7 === 0 ? canonicalState(s) : null;
        const inputs = [ais[0].think(s), ais[1].think(s)] as [Command[], Command[]];
        if (before !== null && canonicalState(s) !== before)
          throw new Error(`${p.id} changed the state at tick ${s.tick}`);
        for (const pl of [0, 1] as const)
          for (const c of inputs[pl]) {
            const why = illegal(s, pl, c);
            if (why) throw new Error(`${p.id} player ${pl} at tick ${s.tick}: ${why}`);
            commands++;
          }
        stepMatch(s, inputs);
      }
      expect(commands).toBeGreaterThan(5);
      expect(s.stats[0].traversals).toBeGreaterThan(20);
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

  it.each(Object.keys(RULESETS))("makes mirrored decisions in mirrored positions under %s", (key) => {
    // Swap sides and AI seeds: the second game must be the exact mirror image of the first, every tick.
    const rules = RULESETS[key] as ArcadeRules;
    for (const seed of [0, 1, 2]) {
      for (const [pa, pb] of [
        ["expert", "beginner"],
        ["advanced", "intermediate"],
        ["novice", "novice"],
      ] as const) {
        const board = generateMatchBoard(rules, seed, { complexity: seed === 2 ? "expert" : "advanced" });
        const x = createMatch(rules, board);
        const y = createMatch(rules, board);
        const xa = [new ArcadeAi(0, aiProfile(pa), 100 + seed), new ArcadeAi(1, aiProfile(pb), 200 + seed)];
        const ya = [new ArcadeAi(0, aiProfile(pb), 200 + seed), new ArcadeAi(1, aiProfile(pa), 100 + seed)];
        while (!x.result) {
          stepMatch(x, [xa[0]!.think(x), xa[1]!.think(x)]);
          stepMatch(y, [ya[0]!.think(y), ya[1]!.think(y)]);
          if (x.tick % 10 === 0 && canonicalState(mirrorState(x)) !== canonicalState(y))
            throw new Error(`seed ${seed} ${pa}/${pb}: games diverge from mirror by tick ${x.tick}`);
        }
        expect(canonicalState(mirrorState(x))).toBe(canonicalState(y));
      }
    }
  });

  it("keeps a decision's deadline through forced corners (regression)", () => {
    // 4x2 panel. Blue starts at (0,1) = 4: east into the corner (1,1) = 5, north into the corner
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
    // Latency 14: the junction becomes the decision site when Blue sets off (tick ~11) and Blue reaches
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
    // Corridor 0-1-2-3. Blue stopped at 1, Amber at 3. Square 0 is Amber's, claimed at tick 0 and shielded
    // until tick 75; square 2 is neutral. At tick 60 with a 25-tick latency, Blue cannot move before tick 85,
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
    const s = createMatch(RULESETS["micro-grace@0.2.0"]!, generateBoard(3));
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

describe("AI junction visits and territory forecasting", () => {
  // 4x4 ring around the edge with a one-square spur south from (1,0): the ring's only junction.
  function ringWithSpur(): Board {
    const masks = new Array<number>(16).fill(0);
    const link = (a: number, b: number, d: Direction) => {
      masks[a] = (masks[a] as number) | d;
      masks[b] = (masks[b] as number) | opposite(d);
    };
    for (let x = 0; x < 3; x++) {
      link(x, x + 1, Dir.E);
      link(12 + x, 13 + x, Dir.E);
    }
    for (let y = 0; y < 3; y++) {
      link(y * 4, y * 4 + 4, Dir.S);
      link(y * 4 + 3, y * 4 + 7, Dir.S);
    }
    link(1, 5, Dir.S);
    // Amber parks on the spur, so Blue's loop passes the same junction every lap.
    return { width: 4, height: 4, masks, starts: [0, 5], seed: 0, generatorVersion: "test", complexity: "beginner" };
  }

  it("makes a fresh decision each time a keep-straight loop returns to the same junction (regression)", () => {
    const rules = { ...RULESETS["micro-straight@0.1.0"]!, dominanceCells: 16, durationTicks: 3000 };
    const s = createMatch(rules, ringWithSpur());
    const ai = new ArcadeAi(0, { ...aiProfile("expert"), blunderRate: 0 }, 1);
    const decisions: string[] = [];
    let last = "";
    while (!s.result) {
      const cmds = ai.think(s);
      const d = (ai as unknown as { decision: { site: number; visit: number } | null }).decision;
      const key = d ? `${d.site}:${d.visit}` : "";
      if (key && key !== last) decisions.push(key);
      last = key;
      stepMatch(s, [cmds, []]);
    }
    const visitsPerSite = new Map<string, number>();
    for (const k of decisions) {
      const site = k.split(":")[0] as string;
      visitsPerSite.set(site, (visitsPerSite.get(site) ?? 0) + 1);
    }
    // Over 60 s the piece passes each junction many times; each pass is its own decision.
    expect(Math.max(...visitsPerSite.values())).toBeGreaterThan(10);
  });

  it("values a square by whether it will be fortified when the piece gets there", () => {
    // Corridor 0-1-2-3, Blue at 1, Amber at 3. Square 0 is Amber's, claimed at tick 0; it fortifies at tick 100.
    // At tick 90 with a 30-tick latency, Blue cannot arrive before it is fortified, so square 0 is worth half,
    // less than the neutral square 2.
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
    const rules = { ...RULESETS["micro-fortify@0.1.0"]!, dominanceCells: 4 };
    const decide = (tick: number) => {
      const s = createMatch(rules, board);
      s.tick = tick;
      s.owner[0] = 1;
      s.claimedAt[0] = 0;
      s.counts = [1, 2];
      const profile: AiProfile = { ...aiProfile("advanced"), reactionTicks: 30, horizon: 1, blunderRate: 0 };
      const ai = new ArcadeAi(0, profile, 1);
      ai.think(s);
      return (ai as unknown as { decision: { dir: Direction } }).decision.dir;
    };
    expect(decide(0)).toBe(Dir.W); // arrives at tick ~36: still an ordinary enemy square, worth more
    expect(decide(90)).toBe(Dir.E); // arrives after tick 100: fortified, worth half
  });
});

describe("AI planning under territory rules (Codex review of PR 11)", () => {
  const corridor = (n: number, starts: [number, number]): Board => ({
    width: n,
    height: 1,
    masks: Array.from({ length: n }, (_, i) => (i > 0 ? Dir.W : 0) | (i < n - 1 ? Dir.E : 0)),
    starts,
    seed: 0,
    generatorVersion: "test",
    complexity: "beginner",
  });
  const profile: AiProfile = { ...aiProfile("advanced"), reactionTicks: 0, horizon: 1, blunderRate: 0 };

  it("supply lines: does not value taking the opponent's protected home", () => {
    // Corridor 0..5. Amber's home is square 0 and Amber's piece has left for square 5. Blue stops at 2.
    // West passes Amber's square 1 and Amber's home 0, which cannot be taken; east claims neutral 3 and 4.
    const s = createMatch({ ...RULESETS["micro-supply@0.1.0"]!, dominanceCells: 6 }, corridor(6, [2, 0]));
    pieceOf(s, 1).cell = 5;
    s.tick = 500;
    s.owner[0] = 1;
    s.owner[1] = 1;
    s.claimedAt[0] = 0;
    s.claimedAt[1] = 0;
    s.counts = [1, 2];
    const ai = new ArcadeAi(0, profile, 1);
    ai.think(s);
    expect((ai as unknown as { decision: { dir: Direction } }).decision.dir).toBe(Dir.E);
  });

  it("open trails: passing a banked square earns no banking value for claims made after it", () => {
    // Corridor 0..4, Amber at 0, Blue at 1. East passes Blue's banked square 2, then claims neutral 3 and 4,
    // which stay provisional: the plan is worth exactly what it is worth without a territory rule.
    const value = (rules: ArcadeRules) => {
      const s = createMatch({ ...rules, dominanceCells: 5 }, corridor(5, [1, 0]));
      s.owner[2] = 0;
      s.counts = [2, 1];
      const ai = new ArcadeAi(0, profile, 1) as unknown as {
        evaluate: (...args: unknown[]) => number;
      };
      return ai.evaluate(s, 1, Dir.E, 1, new Set(), new Set(), 0, new Array(5).fill(64), 0, 0, 0);
    };
    expect(value(RULESETS["micro-trail@0.1.0"]!)).toBeCloseTo(value(MICRO_RULES_V0_1), 9);
  });
});

describe("territory forecasts follow the engine (review 3, H2)", () => {
  const corridor = (n: number, starts: [number, number]): Board => ({
    width: n,
    height: 1,
    masks: Array.from({ length: n }, (_, i) => (i > 0 ? Dir.W : 0) | (i < n - 1 ? Dir.E : 0)),
    starts,
    seed: 0,
    generatorVersion: "test",
    complexity: "beginner",
  });
  const profile: AiProfile = { ...aiProfile("advanced"), reactionTicks: 0, horizon: 1, blunderRate: 0 };
  const evaluate = (ai: ArcadeAi, ...args: unknown[]) =>
    (ai as unknown as { evaluate: (...a: unknown[]) => number }).evaluate(...args);

  it("supply lines: taking enemy squares that end up cut off keeps their denial value", () => {
    // Corridor 0..5: Blue's home 0, neutral 1, Blue's piece on its square 2, Amber owns 3..5 (home 5).
    // Going east claims Amber's 3 and 4, which are then cut off from Blue's home and turn neutral: Blue gains
    // nothing from them, but Amber still loses two squares. Only the ownership value (1 each) is cancelled.
    const s = createMatch({ ...RULESETS["micro-supply@0.1.0"]!, dominanceCells: 6 }, corridor(6, [0, 5]));
    pieceOf(s, 0).cell = 2;
    s.owner.fill(-1); // NEUTRAL
    s.owner[0] = 0;
    s.owner[2] = 0;
    for (const c of [3, 4, 5]) s.owner[c] = 1;
    s.counts = [2, 3];
    const ai = new ArcadeAi(0, profile, 1) as unknown as {
      territoryGain: (...a: unknown[]) => number;
    };
    // Cut off after the plan: 2, 3, 4 (−3); square 2 is already cut off now (+1); Amber keeps 5 supplied.
    const gain = ai.territoryGain(s, new Set([3, 4]), 5, 0, 4);
    expect(gain).toBeCloseTo(-2, 9);
    // The plan's claim value for the two enemy squares is 2w, so the net stays at the denial value 2(w − 1) > 0.
    expect(2 * profile.enemyWeight + gain).toBeGreaterThan(0.5);
  });

  it("supply lines: claims made while cut off from home are worth nothing unless the piece anchors them", () => {
    // Corridor 0..5: Blue's home 0, neutral square 1 between it and Blue's piece at 2, Amber at home 5.
    const value = (key: string) => {
      const s = createMatch({ ...RULESETS[key]!, dominanceCells: 6 }, corridor(6, [0, 5]));
      pieceOf(s, 0).cell = 2;
      return evaluate(
        new ArcadeAi(0, profile, 1),
        s,
        2,
        Dir.E,
        1,
        new Set(),
        new Set(),
        5,
        new Array(6).fill(64),
        0,
        0,
        0,
      );
    };
    const instant = value("micro-supply@0.1.0");
    const piece = value("micro-supply-piece@0.1.0");
    expect(instant).toBeLessThan(0.1);
    expect(piece).toBeGreaterThan(0.5);
  });

  it("open trails: cutting a trail under revert values the squares that come back", () => {
    // Corridor 0..5, Blue at 1, Amber's provisional trail on 3 and 4 (3 was Blue's before), Amber at 5.
    const value = (key: string) => {
      const s = createMatch({ ...RULESETS[key]!, dominanceCells: 6 }, corridor(6, [1, 5]));
      for (const c of [3, 4]) {
        s.owner[c] = 1;
        s.provisional[c] = 1;
      }
      s.prevOwner[3] = 0;
      s.counts = [1, 3];
      return evaluate(
        new ArcadeAi(0, profile, 1),
        s,
        1,
        Dir.E,
        1,
        new Set(),
        new Set(),
        5,
        new Array(6).fill(64),
        0,
        0,
        0,
      );
    };
    expect(value("micro-trail-revert@0.1.0")).toBeGreaterThan(value("micro-trail@0.1.0"));
    expect(value("micro-trail-steal@0.1.0")).toBeGreaterThan(value("micro-trail-revert@0.1.0"));
  });

  it("open trails: entering a square of a trail it cuts still claims it, as a neutral square", () => {
    // Amber's provisional trail on 2 and 3. Claiming both is worth one more neutral square than claiming one.
    const s = createMatch({ ...RULESETS["micro-trail@0.1.0"]!, dominanceCells: 6 }, corridor(6, [1, 5]));
    for (const c of [2, 3]) {
      s.owner[c] = 1;
      s.provisional[c] = 1;
    }
    s.counts = [1, 3];
    const ai = new ArcadeAi(0, profile, 1) as unknown as {
      territoryGain: (s: ArcadeState, claimed: Set<number>, opp: number, secured: number, end: number) => number;
    };
    const w = profile.enemyWeight;
    const one = w + ai.territoryGain(s, new Set([2]), 5, 0, 2);
    const both = 2 * w + ai.territoryGain(s, new Set([2, 3]), 5, 0, 3);
    expect(both - one).toBeCloseTo(1, 9);
  });
});

describe("arrival forecasts match the engine at shield and fortify boundaries (review 3, M5)", () => {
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
  for (const key of ["micro-shield@0.1.0", "micro-fortify@0.1.0"]) {
    it(`${key}: the AI's forecast for an adjacent enemy square agrees with what the engine does`, () => {
      const rules = { ...RULESETS[key]!, dominanceCells: 4 };
      const boundary = rules.shieldTicks ?? rules.fortify!.afterTicks;
      for (let start = boundary - 10; start <= boundary + 2; start++) {
        const s = createMatch(rules, board);
        s.tick = start;
        s.owner[2] = 1;
        s.claimedAt[2] = 0;
        s.counts = [1, 2];
        const ai = new ArcadeAi(0, { ...aiProfile("advanced"), reactionTicks: 0 }, 1) as unknown as {
          squareValue: (s: ArcadeState, c: number, eta: number) => number;
        };
        const eta = ticksToEnter(s, 0, 2);
        const forecast = ai.squareValue(s, 2, eta);
        stepMatch(s, [[{ type: "move", dir: Dir.E }], []]);
        while (pieceOf(s, 0).cell !== 2 && pieceOf(s, 0).heading !== null) stepMatch(s, [[], []]);
        const status = squareStatus(s, 0, 2);
        // Shielded: the engine leaves it Amber's and the AI should see no value. Fortified: the first pass only
        // breaches it, which the AI values at half.
        if (key.includes("shield")) expect(forecast > 0, `start ${start}`).toBe(s.owner[2] === 0);
        else
          expect(forecast < (aiProfile("advanced").enemyWeight ?? 1), `start ${start}`).toBe(
            status === "breached-by-me",
          );
      }
    });
  }
});

describe("bufferChance", () => {
  // Codex review (PR 29): under a two-turn queue, a junction the AI rolled not to plan ahead must never already
  // hold its buffered turn (the second-slot planner must respect the same roll).
  it("never has a turn buffered for a junction it chose not to plan ahead", () => {
    const rules = RULESETS["micro-queue2@0.1.0"] as ArcadeRules;
    const profile: AiProfile = { ...aiProfile("expert"), id: "expert-half", bufferChance: 0.5 };
    for (const aiSeed of [100, 101, 102]) {
      const s = createMatch(rules, generateBoard(0));
      const ais = [new ArcadeAi(0, profile, aiSeed), new ArcadeAi(1, aiProfile("intermediate"), aiSeed + 1)];
      const rolls = (ais[0] as unknown as { bufferRolls: Map<string, boolean> }).bufferRolls;
      let checked = 0;
      while (!s.result && s.tick < 3000) {
        stepMatch(s, ais.map((ai) => ai.think(s)) as [Command[], Command[]]);
        const piece = pieceOf(s, 0);
        if (piece.heading === null || piece.buffered === null) continue;
        const path = slidePath(s.board, piece.cell, piece.heading);
        const site = path[path.length - 1] as number;
        const key = `${site}:${s.stats[0].traversals + path.length}`;
        if (rolls.has(key)) {
          checked++;
          expect(rolls.get(key), `tick ${s.tick} seed ${aiSeed}`).toBe(true);
        }
      }
      expect(checked).toBeGreaterThan(0);
    }
  });
});
