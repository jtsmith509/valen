import { ALL_DIRECTIONS, type Command, createMatch, createRng, exits, generateBoard, getRuleset, opposite, pieceOf, slidePath, stepMatch } from "@valen/engine";
import { describe, expect, it } from "vitest";
import { turnPreviews } from "../src/game/turn-preview";

const none: Command[] = [];

describe("queued-turn preview", () => {
  it.each(["micro@0.1.0", "micro-straight@0.1.0"])("predicts where %s tries a queued turn, and what the piece does there", (key) => {
    const rules = getRuleset(key)!;
    let taken = 0;
    let blocked = 0;
    for (let seed = 0; seed < 300; seed++) {
      const rng = createRng(seed + 1);
      const s = createMatch(rules, generateBoard(seed, { complexity: seed % 2 ? "advanced" : "beginner" }));
      const me = pieceOf(s, 0);
      const first = exits(s.board, me.cell)[rng.int(exits(s.board, me.cell).length)]!;
      stepMatch(s, [[{ type: "move", dir: first }], none]);
      const heading = me.heading;
      if (heading === null) continue;
      const dir = ALL_DIRECTIONS[rng.int(4)]!;
      if (dir === opposite(heading)) continue; // that reverses on the spot instead of queueing
      stepMatch(s, [[{ type: "move", dir }], none]);
      if (me.heading === null || me.buffered !== dir) continue; // already arrived somewhere this tick
      const [preview] = turnPreviews(s, 0);
      expect(preview?.dir).toBe(dir);
      const site = preview!.site;
      // The site may be the current square again after a small loop: wait for the slide's full length.
      const arrival = s.stats[0].traversals + slidePath(s.board, me.cell, me.heading).length;
      let collided = false;
      for (let t = 0; t < 400 && s.stats[0].traversals < arrival; t++) {
        stepMatch(s, [none, none]);
        if (s.events.some((e) => e.type === "blocked")) collided = true;
        if (me.heading === null) break;
      }
      if (collided) continue;
      expect(me.cell, `seed ${seed}`).toBe(site);
      if (preview!.ok) {
        expect(me.heading, `seed ${seed}: the turn is taken`).toBe(dir);
        taken++;
      } else {
        expect(me.heading, `seed ${seed}: the piece stops or carries straight on`).toBe(preview!.instead);
        blocked++;
      }
    }
    expect(taken).toBeGreaterThan(20);
    expect(blocked).toBeGreaterThan(20);
  });

  it("shows nothing without a queued turn", () => {
    const s = createMatch(getRuleset("micro@0.1.0")!, generateBoard(3));
    expect(turnPreviews(s, 0)).toEqual([]);
  });

  it("places every turn of a four-turn chain on the junction where the piece tries it", () => {
    const rules = { ...getRuleset("micro@0.1.0")!, id: "test-chain", traversalTicks: 50, turnQueue: 4 as const };
    let checked = 0;
    for (let seed = 0; seed < 200; seed++) {
      const rng = createRng(seed + 7);
      const s = createMatch(rules, generateBoard(seed, { complexity: "advanced" }));
      const me = pieceOf(s, 0);
      const first = exits(s.board, me.cell)[rng.int(exits(s.board, me.cell).length)]!;
      stepMatch(s, [[{ type: "move", dir: first }], none]);
      if (me.heading === null) continue;
      for (let k = 0; k < 4; k++) {
        const dir = ALL_DIRECTIONS[rng.int(4)]!;
        if (dir !== opposite(me.heading)) stepMatch(s, [[{ type: "move", dir }], none]);
      }
      const previews = turnPreviews(s, 0);
      expect(previews.length).toBeLessThanOrEqual(4);
      // Walk the piece and record the squares it enters, until it stops.
      const visited: number[] = [];
      let collided = false;
      for (let t = 0; t < 3000 && me.heading !== null; t++) {
        const before = me.cell;
        stepMatch(s, [none, none]);
        if (s.events.some((e) => e.type === "blocked")) collided = true;
        if (me.cell !== before) visited.push(me.cell);
      }
      if (collided || me.heading !== null) continue;
      // Each previewed site is reached in order; the last one is where the piece stops if its turn can't be taken.
      let from = 0;
      for (const p of previews) {
        const at = visited.indexOf(p.site, from);
        expect(at, `seed ${seed}: site ${p.site} reached`).toBeGreaterThanOrEqual(0);
        from = at + 1;
      }
      const last = previews[previews.length - 1];
      if (last && !last.ok) expect(me.cell, `seed ${seed}: stops where the turn fails`).toBe(last.site);
      checked++;
    }
    expect(checked).toBeGreaterThan(50);
  });
});
