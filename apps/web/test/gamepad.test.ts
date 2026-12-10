import { Dir } from "@valen/engine";
import { describe, expect, it } from "vitest";
import { PAD_BUTTON, PadReader, type PadSnapshot } from "../src/game/gamepad";

const pad = (pressed: number[] = [], axes: number[] = [0, 0]): PadSnapshot => ({
  buttons: Array.from({ length: 17 }, (_, i) => pressed.includes(i)),
  axes,
});

describe("gamepad steering", () => {
  it("sends each D-pad direction once per press, like the keyboard", () => {
    const r = new PadReader();
    expect(r.read(pad([PAD_BUTTON.up])).commands).toEqual([{ type: "move", dir: Dir.N }]);
    expect(r.read(pad([PAD_BUTTON.up])).commands).toEqual([]); // held: no repeat
    r.read(pad());
    expect(r.read(pad([PAD_BUTTON.right])).commands).toEqual([{ type: "move", dir: Dir.E }]);
  });

  it("A stops and Start toggles pause", () => {
    const r = new PadReader();
    expect(r.read(pad([PAD_BUTTON.a])).commands).toEqual([{ type: "stop" }]);
    const start = r.read(pad([PAD_BUTTON.start]));
    expect(start.pause).toBe(true);
    expect(start.commands).toEqual([]);
    expect(r.read(pad([PAD_BUTTON.start])).pause).toBe(false);
  });

  it("the left stick sends a direction past the trigger, a new one on change, and re-arms at the centre", () => {
    const r = new PadReader();
    expect(r.read(pad([], [0.2, 0])).commands).toEqual([]); // inside the dead zone
    expect(r.read(pad([], [0.9, 0.1])).commands).toEqual([{ type: "move", dir: Dir.E }]);
    expect(r.read(pad([], [1, 0])).commands).toEqual([]); // still east
    expect(r.read(pad([], [0.1, -0.9])).commands).toEqual([{ type: "move", dir: Dir.N }]);
    expect(r.read(pad([], [0.4, 0])).commands).toEqual([]); // between the zones: nothing
    r.read(pad([], [0, 0]));
    expect(r.read(pad([], [0, -1])).commands).toEqual([{ type: "move", dir: Dir.N }]); // same way again
  });

  it("reports activity for any new press, so the controls plate can light the gamepad up", () => {
    const r = new PadReader();
    expect(r.read(pad()).active).toBe(false);
    expect(r.read(pad([3])).active).toBe(true); // a face button with no game action still counts
    expect(r.read(pad([3])).active).toBe(false);
  });

  it("reset forgets held buttons", () => {
    const r = new PadReader();
    r.read(pad([PAD_BUTTON.left]));
    r.reset();
    expect(r.read(pad([PAD_BUTTON.left])).commands).toEqual([{ type: "move", dir: Dir.W }]);
  });

  it("two panels: left stick and D-pad steer the left piece, right stick the right one", () => {
    const r = new PadReader();
    expect(r.read(pad([PAD_BUTTON.up]), true).commands).toEqual([{ type: "move", dir: Dir.N, piece: 0 }]);
    expect(r.read(pad([], [0, 0, 0.9, 0]), true).commands).toEqual([{ type: "move", dir: Dir.E, piece: 1 }]);
    expect(r.read(pad([], [0, 0, 0.9, 0]), true).commands).toEqual([]); // held: once
    expect(r.read(pad([], [-0.9, 0, 0, 0]), true).commands).toEqual([{ type: "move", dir: Dir.W, piece: 0 }]);
  });

  it("two panels: left bumper or trigger stops the left piece, right ones the right piece", () => {
    const r = new PadReader();
    expect(r.read(pad([PAD_BUTTON.lb]), true).commands).toEqual([{ type: "stop", piece: 0 }]);
    expect(r.read(pad([PAD_BUTTON.rb]), true).commands).toEqual([{ type: "stop", piece: 1 }]);
    expect(r.read(pad([PAD_BUTTON.rt]), true).commands).toEqual([{ type: "stop", piece: 1 }]);
    expect(r.read(pad([PAD_BUTTON.a]), true).commands).toEqual([{ type: "stop", piece: 0 }]);
  });

  it("one panel ignores the right stick", () => {
    const r = new PadReader();
    expect(r.read(pad([], [0, 0, 0.9, 0])).commands).toEqual([]);
  });

  it("switch mode: bumpers pick the board, every stick and the D-pad steer it, A stops it", () => {
    const r = new PadReader();
    expect(r.read(pad([], [0.9, 0, 0, 0]), true, "switch").commands).toEqual([{ type: "move", dir: Dir.E, piece: 0 }]);
    expect(r.read(pad([PAD_BUTTON.rb]), true, "switch").commands).toEqual([]); // picks the right board, no stop
    expect(r.selected).toBe(1);
    // Chaining: push, centre, push again.
    expect(r.read(pad([], [0, 0.9, 0, 0]), true, "switch").commands).toEqual([{ type: "move", dir: Dir.S, piece: 1 }]);
    r.read(pad());
    expect(r.read(pad([], [0, 0, 0, 0.9]), true, "switch").commands).toEqual([{ type: "move", dir: Dir.S, piece: 1 }]);
    expect(r.read(pad([PAD_BUTTON.up]), true, "switch").commands).toEqual([{ type: "move", dir: Dir.N, piece: 1 }]);
    expect(r.read(pad([PAD_BUTTON.a]), true, "switch").commands).toEqual([{ type: "stop", piece: 1 }]);
    expect(r.read(pad([PAD_BUTTON.lt]), true, "switch").commands).toEqual([{ type: "stop", piece: 0 }]);
    r.read(pad([PAD_BUTTON.lb]), true, "switch");
    expect(r.selected).toBe(0);
  });
});
