// @vitest-environment happy-dom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ToastProvider } from "@/components/ui";
import { DEMO_CLIENT_ID } from "@/data/seed";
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

describe("Command palette in the shells", () => {
  afterEach(() => act(() => demoStore.setRole("owner")));

  it("does not offer Financeiro to the support role, but does to the owner", () => {
    setPathname("/admin/overview");
    act(() => demoStore.setRole("support"));
    const { unmount } = render(
      <ToastProvider>
        <AdminShell>
          <p>Conteúdo</p>
        </AdminShell>
      </ToastProvider>,
    );
    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    fireEvent.change(screen.getByRole("combobox", { name: /Buscar páginas/ }), { target: { value: "financeiro" } });
    expect(
      within(screen.getByRole("listbox"))
        .queryAllByRole("option")
        .filter((o) => o.textContent?.startsWith("Financeiro")),
    ).toHaveLength(0);
    unmount();

    act(() => demoStore.setRole("owner"));
    render(
      <ToastProvider>
        <AdminShell>
          <p>Conteúdo</p>
        </AdminShell>
      </ToastProvider>,
    );
    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    fireEvent.change(screen.getByRole("combobox", { name: /Buscar páginas/ }), { target: { value: "financeiro" } });
    expect(within(screen.getByRole("listbox")).getAllByRole("option")[0]).toHaveTextContent("Financeiro");
  });

  it("finds the client's cases by id", () => {
    setPathname("/client/dashboard");
    renderClient();
    fireEvent.keyDown(document, { key: "k", metaKey: true });
    const first = demoStore.db.cases.find((c) => c.userId === DEMO_CLIENT_ID) ?? demoStore.db.cases[0];
    fireEvent.change(screen.getByRole("combobox", { name: /Buscar páginas/ }), { target: { value: first.id } });
    expect(within(screen.getByRole("listbox")).getAllByRole("option")[0]).toHaveTextContent(first.id);
  });
});
