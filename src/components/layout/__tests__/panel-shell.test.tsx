// @vitest-environment happy-dom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ToastProvider } from "@/components/ui";
import { demoStore } from "@/store/demo-store";
import { setPathname } from "@/test/next-mocks";
import { AdminShell } from "../admin-shell";
import { ClientShell } from "../client-shell";

function renderClient() {
  return render(
    <ToastProvider>
      <ClientShell>
        <p>Conteúdo</p>
      </ClientShell>
    </ToastProvider>,
  );
}

describe("PanelShell", () => {
  beforeEach(() => setPathname("/client/dashboard"));

  it("opens the mobile menu with focus on Fechar menu, inerts the content, and Escape restores focus", () => {
    renderClient();
    const menu = screen.getByRole("button", { name: "Menu" });
    fireEvent.click(menu);

    expect(screen.getByRole("button", { name: "Fechar menu" })).toHaveFocus();
    expect(screen.getByText("Conteúdo").closest("[inert]")).not.toBeNull();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.getByText("Conteúdo").closest("[inert]")).toBeNull();
    expect(menu).toHaveFocus();
  });

  it("collapses the sidebar, remembers it and keeps the links reachable", () => {
    renderClient();
    const toggle = screen.getByRole("button", { name: "Recolher menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(toggle);

    expect(screen.getByRole("button", { name: "Recolher menu" })).toHaveAttribute("aria-expanded", "false");
    expect(localStorage.getItem("veridok-sidebar")).toBe("collapsed");
    expect(screen.getByRole("link", { name: "Painel" })).toBeInTheDocument();
  });
});

describe("AdminShell", () => {
  afterEach(() => act(() => demoStore.setRole("owner")));

  it("hides the Financeiro link from the support role", () => {
    setPathname("/admin/overview");
    act(() => demoStore.setRole("support"));
    render(
      <ToastProvider>
        <AdminShell>
          <p>Conteúdo</p>
        </AdminShell>
      </ToastProvider>,
    );
    expect(screen.queryByRole("link", { name: /Financeiro/ })).toBeNull();
    expect(screen.getByRole("link", { name: /Visão geral/ })).toBeInTheDocument();
  });
});
