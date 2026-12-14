// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { demoStore } from "@/store/demo-store";
import { overviewCounts } from "../overview-counts";

describe("overviewCounts", () => {
  afterEach(() => demoStore.setRole("owner"));

  it("counts match the queue sources for the owner", () => {
    demoStore.setRole("owner");
    const byKey = Object.fromEntries(overviewCounts(demoStore).map((c) => [c.key, c.value]));
    expect(byKey.divergent ?? 0).toBe(demoStore.divergentFiles().filter((f) => !demoStore.incidents[f.id]).length);
    expect(byKey.overdue).toBe(demoStore.db.payments.filter((p) => p.status === "overdue").length);
  });

  it("hides what the profile cannot see", () => {
    demoStore.setRole("finance");
    expect(overviewCounts(demoStore).map((c) => c.key)).toEqual(["overdue"]);
  });

  it("never lists a zero", () => {
    expect(overviewCounts(demoStore).every((c) => c.value > 0)).toBe(true);
  });
});
