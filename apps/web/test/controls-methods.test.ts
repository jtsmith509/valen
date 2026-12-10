import { describe, expect, it } from "vitest";
import { CONTROL_METHODS, methodOfPointer, methodOrder } from "../src/controls/methods";

describe("controls plate content", () => {
  it("covers keyboard, touch, mouse or trackpad, and gamepad", () => {
    expect(CONTROL_METHODS.map((m) => m.id)).toEqual(["keys", "touch", "mouse", "pad"]);
    for (const m of CONTROL_METHODS) expect(m.lines.length).toBeGreaterThan(0);
  });

  it("puts touch first on touch-first devices and keeps every method", () => {
    expect(methodOrder(false).map((m) => m.id)).toEqual(["keys", "touch", "mouse", "pad"]);
    expect(methodOrder(true).map((m) => m.id)).toEqual(["touch", "keys", "mouse", "pad"]);
  });

  it("maps pointer types to methods (pens steer like fingers)", () => {
    expect(methodOfPointer("mouse")).toBe("mouse");
    expect(methodOfPointer("touch")).toBe("touch");
    expect(methodOfPointer("pen")).toBe("touch");
  });
});
