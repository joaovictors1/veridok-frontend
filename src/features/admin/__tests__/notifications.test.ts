import { describe, expect, it } from "vitest";
import { DemoStore } from "@/store/demo-store";
import { buildNotices } from "../notifications";

describe("admin notices", () => {
  it("lists new cases and requests newest first, and a client's supplement shows up", () => {
    const store = new DemoStore();
    const notices = buildNotices(store);
    expect(notices.length).toBeGreaterThan(0);
    expect(notices.map((n) => n.at)).toEqual(
      notices
        .map((n) => n.at)
        .slice()
        .sort()
        .reverse(),
    );

    store.sendSupplement("VD-1046", "pranchas.pdf");
    expect(buildNotices(store)[0]).toMatchObject({ title: "Complemento recebido", href: "/admin/cases/VD-1046" });
  });

  it("leaves out the visitor's own moves", () => {
    const store = new DemoStore();
    store.assignExpert("VD-1041", store.experts(store.areaOfCase("VD-1041"))[0].id);
    expect(
      buildNotices(store, 100).some((n) => n.id.startsWith("VD-1041") && n.title === "Caso atribuído a você"),
    ).toBe(false);
  });
});
