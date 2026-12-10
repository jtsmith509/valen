import { STRATEGY_PROFILES } from "@valen/ai";
import { getRuleset } from "@valen/engine";
import { describe, expect, it } from "vitest";
import { playPairing } from "../src/index.js";

const strategy = (id: string) => ({ id, profile: STRATEGY_PROFILES.find((p) => p.id === id) as never });

describe("time-weighted control in play (decision 0026)", () => {
  const rules = getRuleset("micro-control-pass@0.1.0");
  const seeds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const ownPasses = (id: string) =>
    playPairing(strategy(id), strategy("control"), seeds, { rules, durationTicks: 3000 }).reduce(
      (t, g) => t + (g.flow?.ownPasses[0] ?? 0),
      0,
    );

  it("the lockdown player passes over its own squares more than the control player", () => {
    const lock = ownPasses("lockdown");
    const ctl = ownPasses("control");
    expect(lock).toBeGreaterThan(ctl);
  });

  it("records captures and breaches, and only control rules breach without capturing", () => {
    const games = playPairing(strategy("lockdown"), strategy("control"), seeds, { rules, durationTicks: 1500 });
    const flows = games.map((g) => g.flow);
    expect(flows.every((f) => f !== undefined)).toBe(true);
    expect(flows.some((f) => (f?.captures[0] ?? 0) + (f?.captures[1] ?? 0) > 0)).toBe(true);
    const plain = playPairing(strategy("lockdown"), strategy("control"), seeds, {
      rules: getRuleset("micro-ramp@0.3.0"),
      durationTicks: 1500,
    });
    expect(plain.every((g) => g.flow?.breaches[0] === 0 && g.flow?.breaches[1] === 0)).toBe(true);
  });
});
