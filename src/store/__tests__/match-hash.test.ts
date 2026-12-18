import { describe, expect, it } from "vitest";
import { DEMO_CLIENT_ID } from "@/data/seed";
import { sha256, sha256Text } from "@/lib/sha256";
import { DemoStore } from "../demo-store";

describe("matchHash", () => {
  const store = new DemoStore();
  const mine = store.db.reports.filter((r) => store.caseById(r.caseId)!.userId === DEMO_CLIENT_ID);
  const hashOf = (fileId: string) => sha256(store.reportPdf(fileId)!);

  it("finds the current version of the client's report", () => {
    const report = mine.find((r) => r.versions.length === 1)!;
    const v = store.currentVersion(report);
    expect(store.matchHash(hashOf(v.fileId), DEMO_CLIENT_ID)).toEqual({
      kind: "currentReport",
      reportId: report.id,
      version: 1,
      caseId: report.caseId,
      issuedAt: v.issuedAt,
      expert: v.issuedBy,
    });
  });

  it("knows a replaced version", () => {
    const revised = mine.find((r) => r.versions.length === 2)!;
    expect(store.matchHash(hashOf(revised.versions[0].fileId), DEMO_CLIENT_ID)).toEqual({
      kind: "supersededReport",
      reportId: revised.id,
      version: 1,
      caseId: revised.caseId,
      supersededAt: revised.versions[1].issuedAt,
      currentVersion: 2,
    });
  });

  it("says a report of another client is Veridok's, without details", () => {
    const foreign = store.db.reports.find((r) => store.caseById(r.caseId)!.userId !== DEMO_CLIENT_ID)!;
    expect(store.matchHash(hashOf(store.reportFileId(foreign)), DEMO_CLIENT_ID)).toEqual({ kind: "foreignReport" });
  });

  it("finds a supplement sent with its real hash, only for its owner", () => {
    const local = new DemoStore();
    const record = local.db.cases.find((c) => c.userId === DEMO_CLIENT_ID && c.status === "insufficient")!;
    const hash = sha256Text("complemento real");
    const file = local.sendSupplement(record.id, "complemento.pdf", hash, 16);
    expect(file.sha256).toBe(hash);
    expect(file.size).toBe("16 B");
    expect(local.matchHash(hash, DEMO_CLIENT_ID)).toEqual({
      kind: "caseFile",
      fileId: file.id,
      caseId: record.id,
      name: "complemento.pdf",
      receivedAt: file.receivedAt,
    });
    const other = local.db.users.find((u) => u.id !== DEMO_CLIENT_ID)!;
    expect(local.matchHash(hash, other.id)).toEqual({ kind: "none" });
  });

  it("refuses an empty supplement, so an empty file never verifies as a case file", () => {
    const local = new DemoStore();
    const record = local.db.cases.find((c) => c.userId === DEMO_CLIENT_ID && c.status === "insufficient")!;
    expect(() => local.sendSupplement(record.id, "vazio.pdf", sha256Text(""), 0)).toThrow(
      "O arquivo está vazio. Escolha outro arquivo.",
    );
    expect(local.matchHash(sha256Text(""), DEMO_CLIENT_ID)).toEqual({ kind: "none" });
  });

  it("answers none for an unknown hash", () => {
    expect(store.matchHash(sha256Text("qualquer coisa"), DEMO_CLIENT_ID)).toEqual({ kind: "none" });
  });
});
