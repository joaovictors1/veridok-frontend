import { describe, expect, it } from "vitest";
import { fakeHash } from "@/lib/hash";

describe("test harness", () => {
  it("resolves the @ alias and runs TypeScript", () => {
    expect(fakeHash("a")).toHaveLength(64);
  });
});
