import { describe, expect, it, vi } from "vitest";
import { DemoStore, ROUTINE_SWEEP_AT } from "../demo-store";

describe("integrity state", () => {
  it("knows every file's last state from the first render", () => {
    const store = new DemoStore();
    expect(Object.keys(store.checks)).toHaveLength(store.db.files.length);
    expect(store.lastCheckAt()).toBe(ROUTINE_SWEEP_AT);
  });

  it("agrees with the stored hashes, so overview and integrity show the same divergences", () => {
    const store = new DemoStore();
    const fromHashes = store.db.files.filter((f) => f.sha256 !== f.currentHash).map((f) => f.id);
    expect(store.divergentFiles().map((f) => f.id)).toEqual(expect.arrayContaining(fromHashes));
    expect(store.divergentFiles()).toHaveLength(fromHashes.length);
    expect(fromHashes.length).toBeGreaterThan(0);
  });

  it("registers a divergence once in the case's custody log", () => {
    const store = new DemoStore();
    const [file] = store.divergentFiles();
    const record = store.caseById(file.caseId)!;
    const before = record.custody.length;

    store.registerIncident(file.id);
    store.registerIncident(file.id);

    expect(store.incidents[file.id]).toBeTruthy();
    expect(record.custody).toHaveLength(before + 1);
    expect(record.custody.at(-1)!.text).toContain(file.name);
  });

  it("refuses an incident for an intact file", () => {
    const store = new DemoStore();
    const intact = store.db.files.find((f) => store.checks[f.id].ok)!;
    expect(() => store.registerIncident(intact.id)).toThrow();
  });

  it("checks a supplement at receipt", () => {
    const store = new DemoStore();
    const record = store.db.cases.find((c) => c.status === "insufficient")!;
    const file = store.sendSupplement(record.id, "complemento.pdf");
    expect(store.checks[file.id]?.ok).toBe(true);
  });

  it("a manual verification replaces the routine time", async () => {
    vi.useFakeTimers();
    const store = new DemoStore();
    const done = store.verifyFiles([store.db.files[0].id]);
    vi.runAllTimers();
    await done;
    expect(store.lastCheckAt()).not.toBe(ROUTINE_SWEEP_AT);
    vi.useRealTimers();
  });
});
