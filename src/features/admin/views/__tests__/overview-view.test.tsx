// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { demoStore } from "@/store/demo-store";
import { OverviewView } from "../overview-view";

describe("OverviewView", () => {
  afterEach(() => {
    cleanup();
    demoStore.setRole("owner");
  });

  it("shows a clear bench, without zero counts, when nothing waits on the profile", () => {
    demoStore.setRole("expert");
    const mine = demoStore.db.cases.filter((c) => c.expert === demoStore.session.actor);
    const experts = mine.map((c) => c.expert);
    mine.forEach((c) => (c.expert = "Outro perito"));
    try {
      render(<OverviewView />);
      expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Bancada limpa.");
      expect(screen.getByText("Nenhuma decisão na fila.")).toBeTruthy();
      expect(screen.queryByText(/^0 /)).toBeNull();
    } finally {
      mine.forEach((c, i) => (c.expert = experts[i]));
    }
  });

  it("keeps the queue when decisions wait", () => {
    render(<OverviewView />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/decisões esperam por você/);
    expect(screen.queryByText("Nenhuma decisão na fila.")).toBeNull();
  });

  it("links the overdue payments count to finance", () => {
    render(<OverviewView />);
    const link = screen.getByRole("link", { name: /Pagamentos em atraso/ });
    expect(link.getAttribute("href")).toBe("/admin/finance");
  });
});
