import { describe, expect, it } from "vitest";
import { headerMode, pickActiveSection } from "../header-mode";
import { createSmoothScroll } from "../smooth-scroll";

describe("createSmoothScroll", () => {
  it("returns null under reduced motion", () => {
    expect(createSmoothScroll({ reduce: true, finePointer: true })).toBeNull();
  });
  it("returns null without a fine pointer", () => {
    expect(createSmoothScroll({ reduce: false, finePointer: false })).toBeNull();
  });
});

describe("headerMode", () => {
  it("hides when scrolling down", () => {
    expect(headerMode("visible", 400, 460)).toBe("hidden");
  });
  it("shows when scrolling up", () => {
    expect(headerMode("hidden", 900, 860)).toBe("visible");
  });
  it("ignores jitter of 4px or less", () => {
    expect(headerMode("hidden", 900, 902)).toBe("hidden");
    expect(headerMode("visible", 900, 904)).toBe("visible");
  });
  it("is top below the threshold", () => {
    expect(headerMode("hidden", 900, 40)).toBe("top");
  });
});

describe("pickActiveSection", () => {
  it("picks the last section whose top is within the offset", () => {
    const sections = [
      { id: "servicos", top: 900 },
      { id: "exame", top: 1800 },
    ];
    expect(pickActiveSection(sections, 1700)).toBe("exame");
    expect(pickActiveSection(sections, 100)).toBeNull();
    expect(pickActiveSection(sections, 800)).toBe("servicos");
  });
});
