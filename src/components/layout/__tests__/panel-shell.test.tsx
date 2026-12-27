// @vitest-environment happy-dom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui";
import { demoStore } from "@/store/demo-store";
import { setPathname } from "@/test/next-mocks";
import { AdminShell } from "../admin-shell";
import { ClientShell } from "../client-shell";
import { resetSidebarChoice } from "../use-sidebar-collapse";

const CASE = { id: "c-1", code: "VD-1046", service: "report" };
vi.stubGlobal(
  "fetch",
  vi.fn(async (url: string) =>
    Response.json(url.endsWith("/profile") ? { name: "Ana" } : url.endsWith("/cases") ? [CASE] : []),
  ),
);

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

  it("starts open, collapses on request, remembers it and keeps the links reachable", () => {
    localStorage.removeItem("veridok-sidebar");
    resetSidebarChoice();
    renderClient();
    const collapse = screen.getByRole("button", { name: "Recolher menu" });
    expect(collapse).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(collapse);

    expect(screen.getByRole("button", { name: "Expandir menu" })).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("link", { name: "Painel" })).toBeInTheDocument();
    expect(localStorage.getItem("veridok-sidebar")).toBe("collapsed");
  });

  it("is not moved by another tab saving a different choice", () => {
    localStorage.setItem("veridok-sidebar", "expanded");
    resetSidebarChoice();
    renderClient();
    act(() => {
      localStorage.setItem("veridok-sidebar", "collapsed");
      window.dispatchEvent(new StorageEvent("storage", { key: "veridok-sidebar" }));
    });
    expect(screen.getByRole("button", { name: "Recolher menu" })).toBeInTheDocument();
  });
});

describe("ClientShell", () => {
  it("keeps three places in the menu, with the change requests as a tab of Meus dados", () => {
    setPathname("/client/requests");
    renderClient();
    const menu = within(screen.getByRole("navigation", { name: "Área do cliente" }));
    expect(menu.getAllByRole("link")).toHaveLength(3);
    expect(menu.getByRole("link", { name: /Meus dados/ })).toHaveAttribute("aria-current", "page");
    const tabs = within(screen.getByRole("navigation", { name: "Páginas de Meus dados" }));
    expect(tabs.getByRole("link", { name: /Pedidos de alteração/ })).toHaveAttribute("aria-current", "page");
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
    expect(screen.getByRole("link", { name: /Início/ })).toBeInTheDocument();
  });

  it("groups pages into sections and shows the section's pages as tabs, only on the section's own pages", () => {
    setPathname("/admin/reports");
    const { unmount } = render(
      <ToastProvider>
        <AdminShell>
          <p>Conteúdo</p>
        </AdminShell>
      </ToastProvider>,
    );
    const sidebar = within(screen.getByRole("navigation", { name: "Painel administrativo" }));
    expect(sidebar.getAllByRole("link")).toHaveLength(6);
    expect(sidebar.getByRole("link", { name: "Casos" })).toHaveAttribute("aria-current", "page");
    const tabs = within(screen.getByRole("navigation", { name: "Páginas de Casos" }));
    expect(tabs.getByRole("link", { name: "Laudos emitidos" })).toHaveAttribute("aria-current", "page");
    expect(tabs.getByRole("link", { name: "Casos" })).toHaveAttribute("href", "/admin/cases");
    unmount();

    setPathname("/admin/cases/VD-1042");
    render(
      <ToastProvider>
        <AdminShell>
          <p>Conteúdo</p>
        </AdminShell>
      </ToastProvider>,
    );
    expect(screen.queryByRole("navigation", { name: "Páginas de Casos" })).toBeNull();
  });
});

describe("Command palette in the shells", () => {
  afterEach(() => act(() => demoStore.setRole("owner")));

  it("asks before running an action, and Esc goes back to the list instead of closing", () => {
    setPathname("/admin/overview");
    render(
      <ToastProvider>
        <AdminShell>
          <p>Conteúdo</p>
        </AdminShell>
      </ToastProvider>,
    );
    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    const input = screen.getByRole("combobox", { name: /Buscar páginas/ });
    fireEvent.change(input, { target: { value: "designar" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(screen.getByRole("alertdialog", { name: "Confirmar ação" })).toHaveTextContent(/Designar .* como perito/);
    fireEvent.keyDown(input, { key: "Escape" });
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });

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

  it("finds the client's cases by code", async () => {
    setPathname("/client/dashboard");
    renderClient();
    await screen.findByText("Ana");
    fireEvent.keyDown(document, { key: "k", metaKey: true });
    fireEvent.change(screen.getByRole("combobox", { name: /Buscar páginas/ }), { target: { value: CASE.code } });
    expect(within(screen.getByRole("listbox")).getAllByRole("option")[0]).toHaveTextContent(CASE.code);
  });
});
