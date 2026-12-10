import { describe, expect, it } from "vitest";
import { MATCH_SCENE } from "../src/intro/overview";
import {
  arrowBetween,
  type Cell,
  degreeOf,
  edgeKey,
  edgeSet,
  frameAt,
  SCENES,
  type Scene,
} from "../src/intro/scenes";

const scene = (id: string): Scene => {
  const s = SCENES.find((x) => x.id === id);
  if (!s) throw new Error(`no scene ${id}`);
  return s;
};
const neighbours = (s: Scene, c: Cell, edges: Set<string>): Cell[] =>
  (
    [
      [c[0] + 1, c[1]],
      [c[0] - 1, c[1]],
      [c[0], c[1] + 1],
      [c[0], c[1] - 1],
    ] as Cell[]
  ).filter((n) => edges.has(edgeKey(c, n)));
const same = (a: Cell, b: Cell) => a[0] === b[0] && a[1] === b[1];

describe("how-to-play scenes follow the rules they illustrate", () => {
  for (const s of [...SCENES, MATCH_SCENE]) {
    const edges = edgeSet(s);
    for (const [ai, a] of s.actors.entries()) {
      it(`${s.id}: piece ${ai} moves only along drawn paths, inside the board`, () => {
        for (let k = 1; k < a.route.length; k++) {
          const [p, q] = [a.route[k - 1] as Cell, a.route[k] as Cell];
          expect(edges.has(edgeKey(p, q)), `${p} → ${q}`).toBe(true);
          expect(q[0] >= 0 && q[0] < s.width && q[1] >= 0 && q[1] < s.height).toBe(true);
        }
      });

      it(`${s.id}: piece ${ai} slides through corridors, needs a queued turn at junctions, and stops only where the rules stop it`, () => {
        for (let k = 1; k < a.route.length; k++) {
          const here = a.route[k] as Cell;
          const back = a.route[k - 1] as Cell;
          const onward = neighbours(s, here, edges).filter((n) => !same(n, back));
          const arrival = a.startMs + k * a.msPerSquare;
          if (k === a.route.length - 1) {
            // Stopping: a dead end or a junction with no usable queued turn (or the clock ran out).
            const clock = s.marks.find((m) => m.kind === "clock");
            const timeUp = clock !== undefined && arrival >= clock.toMs;
            expect(onward.length !== 1 || timeUp, `stops at ${here}`).toBe(true);
            continue;
          }
          const next = a.route[k + 1] as Cell;
          if (onward.length === 1) {
            expect(same(onward[0] as Cell, next), `corridor at ${here} leads on`).toBe(true);
          } else {
            const dir = arrowBetween(here, next);
            const queued = s.marks.some(
              (m) =>
                m.kind === "queued" &&
                m.player === a.player &&
                m.arrow === dir &&
                m.fromMs <= arrival &&
                arrival <= m.toMs,
            );
            expect(queued, `junction at ${here} is passed only with a queued turn`).toBe(true);
          }
        }
      });
    }
    it(`${s.id}: ends inside its loop and its still frame is inside the loop`, () => {
      for (const a of s.actors) expect(a.startMs + (a.route.length - 1) * a.msPerSquare).toBeLessThan(s.durationMs);
      expect(s.stillMs).toBeLessThan(s.durationMs);
    });
  }

  it("slide: the piece stops on the junction", () => {
    const s = scene("slide");
    const end = frameAt(s, s.durationMs - 1).pieces[0];
    expect(end && degreeOf(s, [end.x, end.y])).toBeGreaterThanOrEqual(3);
    expect(end?.heading).toBeNull();
  });

  it("paint: every square passed is claimed and stays claimed", () => {
    const s = scene("paint");
    const route = s.actors[0]?.route ?? [];
    const f = frameAt(s, s.durationMs - 1);
    expect(f.counts[0]).toBe(new Set(route.map((c) => `${c}`)).size);
  });

  it("steal: each square taken back is a two-square swing in the lead", () => {
    const s = scene("steal");
    const start = frameAt(s, 0);
    const end = frameAt(s, s.durationMs - 1);
    const stolen = end.claims.filter((c) => c.stolen).length;
    expect(stolen).toBeGreaterThan(0);
    expect(end.counts[0] - end.counts[1] - (start.counts[0] - start.counts[1])).toBe(2 * stolen);
    expect(start.counts[0] - start.counts[1]).toBeLessThan(0);
    expect(end.counts[0] - end.counts[1]).toBeGreaterThan(0);
  });

  it("match (page 1): Blue ends with more squares and the winner shown is Blue", () => {
    const result = MATCH_SCENE.marks.find((m) => m.kind === "result");
    const f = frameAt(MATCH_SCENE, result?.fromMs ?? 0);
    expect(f.counts[0]).toBeGreaterThan(f.counts[1]);
    expect(frameAt(MATCH_SCENE, MATCH_SCENE.durationMs - 1).counts).toEqual(f.counts);
  });

  it("win: the bigger territory when the clock runs out is the winner shown", () => {
    const s = scene("win");
    const result = s.marks.find((m) => m.kind === "result");
    expect(result).toBeDefined();
    const f = frameAt(s, result?.fromMs ?? 0);
    expect(f.counts[0]).toBeGreaterThan(f.counts[1]);
    // Nothing changes after the clock: the pieces have stopped.
    expect(frameAt(s, s.durationMs - 1).counts).toEqual(f.counts);
  });
});
