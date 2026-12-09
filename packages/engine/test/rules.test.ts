import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  type ArcadeRules,
  compatibilityProblems,
  generateBoard,
  getRuleset,
  MICRO_RULES_V0_1,
  type Replay,
  RULESETS,
  runReplay,
  stateHash,
  verifyReplay,
  WITHDRAWN_RULESETS,
} from "../src/index.js";

const fixture = (name: string) => JSON.parse(readFileSync(new URL(`fixtures/${name}`, import.meta.url), "utf8"));

describe("ruleset registry", () => {
  it("resolves only registered keys, never inherited object properties", () => {
    expect(getRuleset("micro@0.1.0")).toBe(MICRO_RULES_V0_1);
    for (const key of ["constructor", "toString", "__proto__", "hasOwnProperty", "", "micro", null, undefined])
      expect(getRuleset(key)).toBeUndefined();
    for (const key of Object.keys(WITHDRAWN_RULESETS)) expect(getRuleset(key)).toBeUndefined();
  });

  it("freezes every published ruleset deeply, with no shared arrays between versions", () => {
    const arrays = new Set<unknown>();
    for (const r of Object.values(RULESETS)) {
      expect(Object.isFrozen(r)).toBe(true);
      expect(Object.isFrozen(r.plateauThresholds)).toBe(true);
      if (r.fortify) expect(Object.isFrozen(r.fortify)).toBe(true);
      expect(arrays.has(r.plateauThresholds)).toBe(false);
      arrays.add(r.plateauThresholds);
      expect(() => {
        (r as { traversalTicks: number }).traversalTicks = 1;
      }).toThrow(TypeError);
    }
    expect(Object.isFrozen(RULESETS)).toBe(true);
  });

  it("matches the pinned values of every published version (never edit a published version)", () => {
    expect(JSON.parse(JSON.stringify(RULESETS))).toEqual(fixture("rulesets.json"));
  });

  it("is compatible with generated boards", () => {
    for (const r of Object.values(RULESETS)) expect(compatibilityProblems(r, generateBoard(1))).toEqual([]);
  });
});

describe("input validation", () => {
  it("rejects board seeds outside uint32", () => {
    for (const seed of [-1, 1.5, 2 ** 32, Number.NaN]) expect(() => generateBoard(seed)).toThrow(RangeError);
    expect(generateBoard(0).seed).toBe(0);
    expect(generateBoard(2 ** 32 - 1).seed).toBe(2 ** 32 - 1);
  });

  it("rejects malformed starts and experimental timing values", () => {
    const board = generateBoard(1);
    const bad = (rules: Partial<ArcadeRules>, b = board) =>
      compatibilityProblems({ ...MICRO_RULES_V0_1, ...rules } as ArcadeRules, b).length > 0;
    expect(bad({}, { ...board, starts: [0.5, 63] })).toBe(true);
    expect(bad({ junctionGraceTicks: -1 })).toBe(true);
    expect(bad({ shieldTicks: 2.5 })).toBe(true);
    expect(bad({ enemyExtraTicks: -2 })).toBe(true);
    expect(bad({ fortify: { afterTicks: 0 } })).toBe(true);
    expect(bad({ turnQueue: 3 as 2 })).toBe(true);
    expect(bad({ plateauThresholds: [10, 5] })).toBe(true);
    expect(bad({ junctionGraceTicks: 0, turnQueue: 2 })).toBe(false);
  });
});

describe("replay compatibility", () => {
  const replays: { key: string; replay: Replay }[] = fixture("replays.json");

  it("has a pinned replay for every registered ruleset", () => {
    expect(replays.map((r) => r.key).sort()).toEqual(Object.keys(RULESETS).sort());
  });

  it.each(replays.map((r) => [r.key, r.replay] as const))("pinned %s replay still verifies", (_key, replay) => {
    expect(verifyReplay(replay)).toBe(true);
  });

  it("rejects older replay formats explicitly instead of re-simulating them differently", () => {
    const current = (replays[0] as { replay: Replay }).replay;
    const legacy = { ...current, format: 1, digest: undefined } as unknown as Replay;
    expect(() => runReplay(legacy)).toThrow(/unsupported replay format 1/);
    const otherDigest = { ...current, digest: "fnv1a64-canonical-v1" } as unknown as Replay;
    expect(() => runReplay(otherDigest)).toThrow(/unsupported replay format/);
  });

  it("rejects withdrawn and unknown rulesets and malformed inputs", () => {
    const current = (replays[0] as { replay: Replay }).replay;
    expect(() => runReplay({ ...current, rulesKey: "micro-grace@0.1.0" })).toThrow(/withdrawn/);
    expect(() => runReplay({ ...current, rulesKey: "constructor" })).toThrow(/unknown ruleset/);
    expect(() => runReplay({ ...current, board: { ...current.board, seed: -1 } })).toThrow(/uint32/);
    const unordered = [...current.inputs].reverse();
    expect(() => runReplay({ ...current, inputs: unordered })).toThrow(/tick order/);
  });

  it("a replay records the format and digest it was made with", () => {
    const { replay } = replays[0] as { replay: Replay };
    expect(replay).toMatchObject({ format: 2, digest: "fnv1a64-canonical-v2" });
    expect(stateHash(runReplay(replay))).toBe(replay.finalHash);
  });
});
