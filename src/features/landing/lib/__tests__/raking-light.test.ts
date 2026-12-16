import { describe, expect, it } from "vitest";
import { lightsTrace, sideOf, type Trace } from "../raking-light";

const fromLeft: Trace = { key: "t", x: 0.5, y: 0.5, from: Math.PI };

describe("lightsTrace", () => {
  it("shows a trace when the light comes from its side", () => {
    expect(lightsTrace({ x: 0.1, y: 0.5 }, fromLeft)).toBe(true);
  });
  it("hides it when the light comes from elsewhere", () => {
    expect(lightsTrace({ x: 0.9, y: 0.5 }, fromLeft)).toBe(false);
    expect(lightsTrace({ x: 0.5, y: 0.1 }, fromLeft)).toBe(false);
  });
  it("hides it when the lamp is too far away", () => {
    expect(lightsTrace({ x: -0.6, y: 0.5 }, fromLeft)).toBe(false);
  });
});

describe("sideOf", () => {
  it("names the side the light comes from", () => {
    expect(sideOf({ x: 0, y: 0.5 })).toBe("esquerda");
    expect(sideOf({ x: 0.5, y: 0 })).toBe("cima");
    expect(sideOf({ x: 1, y: 0.5 })).toBe("direita");
    expect(sideOf({ x: 0.5, y: 1 })).toBe("baixo");
  });
});
