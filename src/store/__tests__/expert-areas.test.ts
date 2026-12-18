import { describe, expect, it } from "vitest";
import { DemoStore } from "../demo-store";

function paidCase(store: DemoStore, specialty: string) {
  const record = store.db.cases.find((c) => c.status === "paid" && c.specialty === specialty);
  if (!record) throw new Error(`no paid ${specialty} case in the seed`);
  return record;
}

describe("experts by area", () => {
  it("filters experts by area", () => {
    const store = new DemoStore();
    const medical = store.experts("medica");
    expect(medical.length).toBeGreaterThan(0);
    medical.forEach((m) => expect(m.areas).toContain("medica"));
    expect(store.experts().length).toBeGreaterThan(medical.length);
  });

  it("refuses an expert outside the case's area", () => {
    const store = new DemoStore();
    const record = paidCase(store, "digital");
    const documents = store.experts("documentos")[0];
    expect(() => store.assignExpert(record.id, documents.id)).toThrow("Este perito não atende a área Forense digital");
    const digital = store.experts("digital")[0];
    store.assignExpert(record.id, digital.id);
    expect(record.expert).toBe(digital.name);
  });

  it("sets the areas of an expert and logs before and after", () => {
    const store = new DemoStore();
    const ana = store.db.team.find((m) => m.id === "e-02")!;
    expect(() => store.setMemberAreas(ana.id, [])).toThrow("Um perito precisa atender ao menos uma área");
    store.setMemberAreas(ana.id, ["medica", "digital"]);
    expect(ana.areas).toEqual(["medica", "digital"]);
    const entry = store.db.accessLog.at(-1)!;
    expect(entry.action).toBe("Áreas do perito alteradas");
    expect(entry.detail).toBe(`${ana.name} · Documentos e identificação → Perícia médica, Forense digital`);
  });

  it("only the owner sets areas", () => {
    const store = new DemoStore();
    store.setRole("support");
    expect(() => store.setMemberAreas("e-02", ["medica"])).toThrow(/permissão/);
  });

  it("asks for an area when inviting an expert", () => {
    const store = new DemoStore();
    expect(() => store.inviteMember({ name: "Nova Perita", email: "nova@veridok.com.br", role: "expert" })).toThrow(
      "Escolha ao menos uma área",
    );
    const member = store.inviteMember({
      name: "Nova Perita",
      email: "nova@veridok.com.br",
      role: "expert",
      areas: ["ambiental"],
    });
    expect(member.areas).toEqual(["ambiental"]);
    const support = store.inviteMember({ name: "Novo Apoio", email: "apoio@veridok.com.br", role: "support" });
    expect(support.areas).toEqual([]);
  });

  it("knows whether the current member reviews an area", () => {
    const store = new DemoStore();
    expect(store.canReviewArea("documentos")).toBe(true); // owner
    expect(store.canReviewArea("medica")).toBe(false);
    store.setRole("expert"); // Ana: documentos
    expect(store.canReviewArea("documentos")).toBe(true);
    expect(store.canReviewArea("digital")).toBe(false);
    store.setRole("support");
    expect(store.canReviewArea("documentos")).toBe(false);
  });
});
