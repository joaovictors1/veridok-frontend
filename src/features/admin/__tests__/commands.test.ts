import { describe, expect, it } from "vitest";
import { searchCommands } from "@/lib/command-search";
import { DemoStore } from "@/store/demo-store";
import { buildAdminActions, buildAdminCommands } from "../commands";

describe("Ctrl K actions", () => {
  it("offers the owner what waits on the team, and running one moves the case on", () => {
    const store = new DemoStore();
    const actions = buildAdminActions(store);
    const assign = actions.find((a) => a.id === "act-assign-VD-1041")!;
    expect(assign.confirm).toMatch(/VD-1041/);

    const message = assign.run!();
    expect(message).toMatch(/VD-1041 agora em exame/);
    expect(store.caseById("VD-1041")!.status).toBe("examination");
    expect(buildAdminActions(store).some((a) => a.id === "act-assign-VD-1041")).toBe(false);
  });

  it("never offers identity changes without a document, nor actions the profile cannot take", () => {
    const store = new DemoStore();
    const ids = buildAdminActions(store).map((a) => a.id);
    const undocumented = store.db.requests.filter(
      (r) => r.status === "pending" && (r.type === "name" || r.type === "document") && !r.attachment,
    );
    undocumented.forEach((r) => expect(ids).not.toContain(`act-approve-${r.id}`));

    store.setRole("expert");
    expect(buildAdminActions(store)).toHaveLength(0);
  });

  it("lists actions first when the palette opens empty", () => {
    const store = new DemoStore();
    const results = searchCommands("", buildAdminCommands(store));
    expect(results[0].group).toBe("Ações");
    expect(results.some((r) => r.group === "Páginas")).toBe(true);
  });
});
