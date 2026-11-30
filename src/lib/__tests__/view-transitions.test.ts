import { describe, expect, it } from "vitest";
import { NAV_BACK, NAV_FORWARD, caseTitleName, caseTrackName } from "../view-transitions";

describe("view transition names", () => {
  it("exposes the direction types", () => {
    expect(NAV_FORWARD).toBe("nav-forward");
    expect(NAV_BACK).toBe("nav-back");
  });

  it("builds a stable name per case", () => {
    expect(caseTitleName("VD-1042")).toBe("case-title-VD-1042");
    expect(caseTrackName("VD-1042")).toBe("case-track-VD-1042");
  });

  it("produces valid CSS identifiers", () => {
    expect(caseTrackName("VD-1042")).toMatch(/^[a-z][a-z0-9-]*$/i);
    expect(caseTitleName("VD-1042")).toMatch(/^[a-z][a-z0-9-]*$/i);
  });
});
