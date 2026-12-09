import { aiProfile } from "@valen/ai";
import { createMatch, Dir, exits, generateBoard, MICRO_RULES_V0_1, stepMatch } from "@valen/engine";
import { describe, expect, it } from "vitest";
import { corridor } from "../../engine/test/helpers.js";
import { forecastOptions } from "../src/index.js";
import { smallMatch } from "./helpers.js";

const opts = { horizonTicks: 150, opponent: aiProfile("novice"), seed: 7 };

describe("forecastOptions", () => {
  it("gives one forecast per legal move plus holding still, for a stopped piece", () => {
    const s = createMatch(MICRO_RULES_V0_1, generateBoard(42));
    const f = forecastOptions(s, 0, opts);
    const moves = exits(s.board, s.board.starts[0]);
    expect(f.map((o) => o.choice).sort()).toEqual([...moves, "stop"].sort());
  });

  it("is deterministic and does not change the state it is given", () => {
    const s = createMatch(MICRO_RULES_V0_1, generateBoard(42));
    const before = JSON.stringify(s);
    expect(forecastOptions(s, 0, opts)).toEqual(forecastOptions(s, 0, opts));
    expect(JSON.stringify(s)).toBe(before);
  });

  it("reports squares gained and the margin change on a corridor", () => {
    const s = smallMatch(corridor(8, [0, 7]));
    const f = forecastOptions(s, 0, { ...opts, horizonTicks: 18 });
    const east = f.find((o) => o.choice === Dir.E);
    expect(east?.gained).toBe(3);
    expect(f.find((o) => o.choice === "stop")?.gained).toBe(0);
    expect(f[0]?.choice).toBe(Dir.E); // sorted best first
  });

  it("returns nothing for a finished match", () => {
    const s = createMatch(MICRO_RULES_V0_1, generateBoard(42));
    stepMatch(s, [[{ type: "resign" }], []]);
    expect(forecastOptions(s, 0, opts)).toEqual([]);
  });
});
