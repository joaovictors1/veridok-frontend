import { describe, expect, it } from "vitest";
import { businessDaysSince } from "@/lib/format";
import { isStalled, stageOfCase, turnOf } from "@/lib/case-flow";
import { draftContent } from "@/data/report-drafts";
import { DemoStore } from "../demo-store";

const draftFor = (record: {
  service: Parameters<typeof draftContent>[0];
  specialty: Parameters<typeof draftContent>[1];
}) => ({
  conclusion: "positive" as const,
  content: draftContent(record.service, record.specialty, "positive"),
});

const caseIn = (store: DemoStore, status: string) => store.db.cases.find((c) => c.status === status)!;

describe("business days", () => {
  it("skips weekends and does not count the start day", () => {
    // 2026-11-13 is a Friday
    expect(businessDaysSince("2026-11-13", "2026-11-13")).toBe(0);
    expect(businessDaysSince("2026-11-06", "2026-11-13")).toBe(5);
    expect(businessDaysSince("2026-11-14", "2026-11-16")).toBe(1);
  });
});

describe("case flow", () => {
  it("takes a supplemented case through charge, payment, expert and report, one custody event each", () => {
    const store = new DemoStore();
    const record = caseIn(store, "insufficient");
    store.sendSupplement(record.id, "complemento.pdf");
    expect(stageOfCase(record, store.db.payments)).toBe("triage");

    const before = record.custody.length;
    const payment = store.acceptAndCharge(record.id);
    expect(stageOfCase(record, store.db.payments)).toBe("awaitingPayment");
    expect(turnOf("awaitingPayment")).toBe("client");

    store.confirmPayment(payment.id);
    expect(record.status).toBe("paid");

    const expert = store.experts(store.areaOfCase(record.id)).find((m) => m.role === "expert")!;
    store.assignExpert(record.id, expert.id);
    expect(record.status).toBe("examination");
    expect(record.expert).toBe(expert.name);

    store.session = { role: "expert", actor: expert.name, memberId: expert.id };
    const report = store.issueReport(record.id, draftFor(record));
    expect(record.status).toBe("delivered");
    expect(store.reportOfCase(record.id)).toBe(report);
    expect(store.checks[store.reportFileId(report)].ok).toBe(true);
    expect(record.custody.length).toBe(before + 4);
  });

  it("lets support triage and assign, but not issue reports", () => {
    const store = new DemoStore();
    store.setRole("support");
    const paid = caseIn(store, "paid");
    store.assignExpert(paid.id, store.experts(store.areaOfCase(paid.id))[0].id);
    expect(paid.status).toBe("examination");
    expect(() => store.issueReport(paid.id, draftFor(paid))).toThrow();
  });

  it("only the designated expert issues the report", () => {
    const store = new DemoStore();
    const exam = store.db.cases.find((c) => c.status === "examination" && c.expert !== store.session.actor)!;
    expect(() => store.issueReport(exam.id, draftFor(exam))).toThrow(/perito designado/);
  });

  it("refuses a second charge and actions out of stage", () => {
    const store = new DemoStore();
    const awaiting = store.db.cases.find((c) => stageOfCase(c, store.db.payments) === "awaitingPayment")!;
    expect(() => store.acceptAndCharge(awaiting.id)).toThrow(/cobrança em aberto/);
    expect(() => store.assignExpert(awaiting.id, store.experts()[0].id)).toThrow();
    expect(() => store.requestSupplement(caseIn(store, "paid").id, "x")).toThrow();
  });

  it("requires what is missing when asking for a supplement", () => {
    const store = new DemoStore();
    const record = caseIn(store, "insufficient");
    store.sendSupplement(record.id, "a.pdf");
    expect(() => store.requestSupplement(record.id, " ")).toThrow();
    store.requestSupplement(record.id, "Mais 3 assinaturas de 2023");
    expect(record.status).toBe("insufficient");
    expect(record.clientNote).toBe("Mais 3 assinaturas de 2023");
  });

  it("flags a case stalled after 3 business days in the stage", () => {
    const store = new DemoStore();
    const record = caseIn(store, "paid");
    expect(isStalled(record, "2026-11-20")).toBe(true);
    expect(isStalled({ ...record, custody: [{ at: "2026-11-12T10:00:00", text: "x" }] }, "2026-11-13")).toBe(false);
  });
});
