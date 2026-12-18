import { describe, expect, it } from "vitest";
import { createSeedDatabase } from "@/data/seed";
import { AREAS, areaOf } from "@/lib/areas";
import { formatBytes } from "@/lib/format";
import { sha256 } from "@/lib/sha256";
import { DemoStore } from "../demo-store";

describe("seed: areas, versions and real PDFs", () => {
  const db = createSeedDatabase();

  it("gives every case a specialty and every area a delivered case with a report", () => {
    expect(db.cases.every((c) => c.specialty)).toBe(true);
    for (const area of AREAS) {
      const delivered = db.cases.filter((c) => areaOf(c.specialty) === area.key && c.status === "delivered");
      expect(delivered.length, area.key).toBeGreaterThan(0);
      delivered.forEach((c) => expect(db.reports.some((r) => r.caseId === c.id)).toBe(true));
    }
  });

  it("gives every expert at least one area and every area an active expert", () => {
    const experts = db.team.filter((m) => m.role === "expert");
    experts.forEach((m) => expect(m.areas.length, m.name).toBeGreaterThan(0));
    for (const area of AREAS) {
      expect(
        db.team.some((m) => m.status === "active" && m.license && m.areas.includes(area.key)),
        area.key,
      ).toBe(true);
    }
    expect(db.team.find((m) => m.role === "owner")!.areas).toEqual(["documentos"]);
    db.team.filter((m) => m.role === "support" || m.role === "finance").forEach((m) => expect(m.areas).toEqual([]));
  });

  it("registers the real SHA-256 and size of every report version PDF", () => {
    for (const report of db.reports) {
      for (const v of report.versions) {
        const bytes = db.reportPdfs[v.fileId];
        const file = db.files.find((f) => f.id === v.fileId)!;
        expect(bytes, v.fileId).toBeDefined();
        expect(file.sha256).toBe(sha256(bytes));
        expect(file.currentHash).toBe(file.sha256);
        expect(file.size).toBe(formatBytes(bytes.length));
        expect(file.name).toBe(`laudo_${report.id}_v${v.number}.pdf`);
        expect(report.examinedFileIds).not.toContain(v.fileId);
      }
    }
  });

  it("seeds one revised report of the demo client, with justification and changes", () => {
    const revised = db.reports.filter((r) => r.versions.length === 2);
    expect(revised.length).toBeGreaterThan(0);
    const mine = revised.find((r) => db.cases.find((c) => c.id === r.caseId)!.userId === "u-001");
    expect(mine).toBeDefined();
    const v2 = mine!.versions[1];
    expect(v2.justification!.length).toBeGreaterThanOrEqual(15);
    expect(v2.changes!.length).toBeGreaterThan(0);
  });

  it("keeps the real models' data out of the seed", () => {
    const text = JSON.stringify({ ...db, reportPdfs: undefined });
    for (const banned of [
      "Roosewelt",
      "Brito",
      "0001382",
      "0040553",
      "Nu Pagamentos",
      "Santista",
      "3.178,89",
      "3.502,71",
      "Aldenir",
    ]) {
      expect(text).not.toContain(banned);
    }
  });
});

describe("store: report version helpers", () => {
  it("reads the current version", () => {
    const store = new DemoStore();
    const revised = store.db.reports.find((r) => r.versions.length === 2)!;
    expect(store.currentVersion(revised).number).toBe(2);
    expect(store.reportFileId(revised)).toBe(revised.versions[1].fileId);
    expect(store.reportConclusion(revised)).toBe(revised.versions[1].conclusion);
    expect(store.reportPdf(revised.versions[0].fileId)).toBeInstanceOf(Uint8Array);
    expect(store.areaOfCase(revised.caseId)).toBe("documentos");
  });
});
