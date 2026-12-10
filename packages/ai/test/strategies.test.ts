import {
  type ArcadeRules,
  type ArcadeState,
  type Command,
  canonicalState,
  createMatch,
  exits,
  generateBoard,
  getRuleset,
  mirrorState,
  type PlayerId,
  stepMatch,
  traversalTicksNow,
} from "@valen/engine";
import { describe, expect, it } from "vitest";
import { AI_PROFILES, type AiProfile, ArcadeAi, aiProfile, HUMAN_LIMITS, STRATEGY_PROFILES } from "../src/index.js";

const RAMP = getRuleset("micro-ramp@0.2.0") as ArcadeRules;
const FORTIFY = getRuleset("micro-ramp-fortify@0.1.0") as ArcadeRules;
const strat = (id: string) => STRATEGY_PROFILES.find((p) => p.id === id) as AiProfile;
const human = (p: AiProfile): AiProfile => ({ ...p, human: HUMAN_LIMITS });

function game(
  seed: number,
  a: AiProfile,
  b: AiProfile,
  ticks: number,
  watch?: (s: ArcadeState) => void,
  rules: ArcadeRules = RAMP,
) {
  const s = createMatch(rules, generateBoard(seed), { durationTicks: ticks });
  const x = new ArcadeAi(0, a, seed * 3 + 1);
  const y = new ArcadeAi(1, b, seed * 3 + 2);
  while (!s.result) {
    stepMatch(s, [x.think(s), y.think(s)] as [Command[], Command[]]);
    watch?.(s);
  }
  return { s, x, y };
}

/** Player 0's squares with a path to a square it does not own. */
function border(s: ArcadeState): number {
  let n = 0;
  s.owner.forEach((o, c) => {
    if (o !== 0) return;
    const w = s.board.width;
    if (exits(s.board, c).some((d) => s.owner[d === 1 ? c - w : d === 4 ? c + w : d === 2 ? c + 1 : c - 1] !== 0)) n++;
  });
  return n;
}

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];

describe("strategy experiment players (decision 0021)", () => {
  it("are not menu opponents and share one skill level", () => {
    const menu = new Set(AI_PROFILES.map((p) => p.id));
    for (const p of STRATEGY_PROFILES) {
      expect(menu.has(p.id)).toBe(false);
      expect([p.reactionTicks, p.horizon, p.blunderRate]).toEqual([8, 3, 0.03]);
    }
    for (const p of AI_PROFILES) {
      expect(p.strategy).toBeUndefined();
      expect(p.human).toBeUndefined();
    }
  });

  it.each(STRATEGY_PROFILES.map((p) => p.id))("%s with human limits makes mirrored decisions", (id) => {
    const p = human(strat(id));
    const o = human(aiProfile("intermediate"));
    for (const seed of [5, 6]) {
      const s1 = createMatch(RAMP, generateBoard(seed), { durationTicks: 2500 });
      const a1 = new ArcadeAi(0, p, 11);
      const b1 = new ArcadeAi(1, o, 12);
      while (!s1.result) stepMatch(s1, [a1.think(s1), b1.think(s1)] as [Command[], Command[]]);
      const s2 = createMatch(RAMP, generateBoard(seed), { durationTicks: 2500 });
      const a2 = new ArcadeAi(0, o, 12);
      const b2 = new ArcadeAi(1, p, 11);
      while (!s2.result) stepMatch(s2, [a2.think(s2), b2.think(s2)] as [Command[], Command[]]);
      expect(canonicalState(mirrorState(s1))).toBe(canonicalState(s2));
    }
  });

  it("the human-limits model slows decisions at full speed and causes some misclicks", () => {
    let extra = 0;
    let misclicks = 0;
    let decisions = 0;
    for (const seed of SEEDS) {
      const { x } = game(seed, human(strat("control")), human(aiProfile("intermediate")), 6000);
      extra += x.load.extraTicks;
      misclicks += x.load.misclicks;
      decisions += x.load.decisions;
    }
    expect(extra / decisions).toBeGreaterThan(1);
    expect(misclicks).toBeGreaterThan(0);
    const { x } = game(1, strat("control"), aiProfile("intermediate"), 1000);
    expect(x.load.decisions).toBe(0); // off unless asked for
  });

  it("scaffolding keeps a shorter border than the control while pieces are slow", () => {
    const borderAtFullSpeed = (p: AiProfile) =>
      SEEDS.reduce((t, seed) => {
        let b: number | null = null;
        game(seed, p, aiProfile("intermediate"), 6000, (s) => {
          if (b === null && traversalTicksNow(s) === 6) b = border(s) / Math.max(1, s.counts[0]);
        });
        return t + (b ?? 1);
      }, 0);
    expect(borderAtFullSpeed(strat("scaffold"))).toBeLessThan(borderAtFullSpeed(strat("control")));
  });

  const raids = (p: AiProfile, rules: ArcadeRules = RAMP) =>
    SEEDS.reduce((t, seed) => {
      const owned = new Set<number>();
      let n = 0;
      game(
        seed,
        p,
        aiProfile("intermediate"),
        3000,
        (s) => {
          if (owned.size === 0) owned.add(s.board.starts[0]);
          for (const e of s.events)
            if (e.type === "claim" && e.player === (0 as PlayerId)) {
              if (e.previous === 1 && !owned.has(e.cell)) n++;
              owned.add(e.cell);
            }
        },
        rules,
      );
      return t + n;
    }, 0);

  it("the fortress takes fewer squares it never owned than the control", () => {
    expect(raids(strat("fortress"))).toBeLessThan(raids(strat("control")) / 2);
  });

  it("the fortress also leaves fortified enemy ground it never owned alone under fortify", () => {
    expect(raids(strat("fortress"), FORTIFY)).toBeLessThan(raids(strat("control"), FORTIFY) / 2);
  });

  it("the fortress remembers squares it gained by enclosure as its own", () => {
    const rules = getRuleset("micro-enclose@0.1.0") as ArcadeRules;
    let enclosed = 0;
    for (const seed of SEEDS) {
      const owned = new Set<number>();
      const { x } = game(
        seed,
        strat("fortress-mark"),
        aiProfile("intermediate"),
        3000,
        (s) => {
          s.owner.forEach((o, c) => {
            if (o === 0) owned.add(c);
          });
          for (const e of s.events) if (e.type === "enclosed" && e.player === (0 as PlayerId)) enclosed++;
        },
        rules,
      );
      const remembered = (x as unknown as { everOwned: Set<number> }).everOwned;
      for (const c of owned) expect(remembered.has(c)).toBe(true);
    }
    expect(enclosed).toBeGreaterThan(0);
  });

  it("clones a strategy player with human limits exactly", () => {
    const s = createMatch(RAMP, generateBoard(9), { durationTicks: 3000 });
    const a = new ArcadeAi(0, human(strat("flood")), 3);
    const b = new ArcadeAi(1, human(strat("countertrap")), 4);
    for (let i = 0; i < 1500; i++) stepMatch(s, [a.think(s), b.think(s)] as [Command[], Command[]]);
    const s2 = JSON.parse(JSON.stringify(s)) as ArcadeState;
    const a2 = a.clone();
    const b2 = b.clone();
    while (!s.result) {
      stepMatch(s, [a.think(s), b.think(s)] as [Command[], Command[]]);
      stepMatch(s2, [a2.think(s2), b2.think(s2)] as [Command[], Command[]]);
    }
    expect(canonicalState(s2)).toBe(canonicalState(s));
  });
});
