import { describe, expect, it } from "vitest";
import { headerMode, pickActiveSection } from "../header-mode";
import { anchorTargetId, createSmoothScroll } from "../smooth-scroll";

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
  it("never hides under reduced motion", () => {
    expect(headerMode("visible", 400, 460, 80, true)).toBe("visible");
    expect(headerMode("hidden", 900, 902, 80, true)).toBe("visible");
    expect(headerMode("visible", 900, 40, 80, true)).toBe("top");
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

describe("anchorTargetId", () => {
  const click = { defaultPrevented: false, button: 0, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false };
  const link = (href: string | null, target: string | null = null) => ({
    getAttribute: (n: string) => (n === "href" ? href : target),
  });
  it("returns the decoded id for a plain primary click", () => {
    expect(anchorTargetId(click, link("#servicos"))).toBe("servicos");
    expect(anchorTargetId(click, link("#a%20b"))).toBe("a b");
  });
  it("leaves modified, non-primary and prevented clicks to the browser", () => {
    expect(anchorTargetId({ ...click, ctrlKey: true }, link("#x"))).toBeNull();
    expect(anchorTargetId({ ...click, metaKey: true }, link("#x"))).toBeNull();
    expect(anchorTargetId({ ...click, shiftKey: true }, link("#x"))).toBeNull();
    expect(anchorTargetId({ ...click, altKey: true }, link("#x"))).toBeNull();
    expect(anchorTargetId({ ...click, button: 1 }, link("#x"))).toBeNull();
    expect(anchorTargetId({ ...click, defaultPrevented: true }, link("#x"))).toBeNull();
  });
  it("ignores targeted links, bare hashes and malformed hashes", () => {
    expect(anchorTargetId(click, link("#x", "_blank"))).toBeNull();
    expect(anchorTargetId(click, link("#"))).toBeNull();
    expect(anchorTargetId(click, link("#%"))).toBeNull();
  });
});
