import { describe, expect, it } from "vitest";
import { pickActiveStep } from "../active-step";

describe("pickActiveStep", () => {
  it("picks the most visible step", () => expect(pickActiveStep([0.1, 0.8, 0.3, 0], 0)).toBe(1));
  it("breaks ties toward the earlier step", () => expect(pickActiveStep([0.5, 0.5, 0, 0], 3)).toBe(0));
  it("keeps the previous step when nothing is visible", () => expect(pickActiveStep([0, 0, 0, 0], 2)).toBe(2));
});
