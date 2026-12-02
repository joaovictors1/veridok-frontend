// @vitest-environment happy-dom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { CommandItem } from "@/lib/command-search";
import { NAV_FORWARD } from "@/lib/view-transitions";
import { routerPush } from "@/test/next-mocks";
import { Modal } from "@/components/ui/modal";
import { CommandPalette } from "../command-palette";

const fixture: CommandItem[] = [
  { id: "page-overview", label: "Visão geral", group: "Páginas", href: "/admin/overview" },
  { id: "page-cases", label: "Casos", group: "Páginas", href: "/admin/cases" },
  {
    id: "case-VD-1042",
    label: "Laudo pericial grafotécnico",
    group: "Casos",
    href: "/admin/cases/VD-1042",
    keywords: ["VD-1042"],
    hint: "VD-1042",
  },
];

function setup() {
  const user = userEvent.setup();
  render(
    <>
      <button>Antes</button>
      <CommandPalette items={fixture} />
    </>,
  );
  const before = screen.getByRole("button", { name: "Antes" });
  before.focus();
  return { user, before };
}

describe("CommandPalette", () => {
  it("opens with Ctrl+K, filters, and Enter navigates with the forward transition", async () => {
    const { user } = setup();
    expect(screen.queryByRole("combobox")).toBeNull();

    await user.keyboard("{Control>}k{/Control}");
    const input = screen.getByRole("combobox");
    expect(input).toHaveFocus();

    await user.type(input, "casos");
    await user.keyboard("{Enter}");

    expect(routerPush).toHaveBeenCalledWith("/admin/cases", { transitionTypes: [NAV_FORWARD] });
    await waitFor(() => expect(screen.queryByRole("combobox")).toBeNull());
  });

  it("follows the combobox pattern and moves the active option with the arrows", async () => {
    const { user } = setup();
    await user.keyboard("{Control>}k{/Control}");
    const input = screen.getByRole("combobox");
    const list = screen.getByRole("listbox");
    expect(input).toHaveAttribute("aria-controls", list.id);

    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(2); // empty query lists the pages only
    expect(options[0]).toHaveAttribute("aria-selected", "true");
    expect(input).toHaveAttribute("aria-activedescendant", options[0].id);

    await user.keyboard("{ArrowDown}");
    expect(screen.getAllByRole("option")[1]).toHaveAttribute("aria-selected", "true");
    expect(input).toHaveAttribute("aria-activedescendant", options[1].id);

    await user.keyboard("{ArrowDown}"); // wraps
    expect(screen.getAllByRole("option")[0]).toHaveAttribute("aria-selected", "true");
  });

  it("finds a case by its id", async () => {
    const { user } = setup();
    await user.keyboard("{Control>}k{/Control}");
    await user.type(screen.getByRole("combobox"), "vd-1042");
    expect(screen.getAllByRole("option")[0]).toHaveTextContent("Laudo pericial grafotécnico");
    await user.keyboard("{Enter}");
    expect(routerPush).toHaveBeenCalledWith("/admin/cases/VD-1042", { transitionTypes: [NAV_FORWARD] });
  });

  it("reopens with Meta+K, and Escape closes and returns focus to the previous element", async () => {
    const { user, before } = setup();
    await user.keyboard("{Meta>}k{/Meta}");
    expect(screen.getByRole("combobox")).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(before).toHaveFocus();
    await waitFor(() => expect(screen.queryByRole("combobox")).toBeNull());
    expect(routerPush).not.toHaveBeenCalled();
  });

  it("keeps the focus in the dialog when a non-focusable part is clicked, so Escape still closes", async () => {
    const { user } = setup();
    await user.keyboard("{Control>}k{/Control}");
    await user.click(screen.getByRole("dialog"));
    expect(screen.getByRole("combobox")).toHaveFocus();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("combobox")).toBeNull());
  });

  it("closes only the palette, not the modal underneath, when Escape is pressed over a modal", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <>
        <Modal title="Confirmar" onClose={onClose} onSubmit={() => {}} />
        <CommandPalette items={fixture} />
      </>,
    );
    await user.click(screen.getByRole("button", { name: /Buscar/ }));
    expect(screen.getByRole("combobox")).toHaveFocus();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("combobox")).toBeNull());
    expect(onClose).not.toHaveBeenCalled();
  });

  it("opens from the Buscar button", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: /Buscar/ }));
    expect(screen.getByRole("combobox")).toHaveFocus();
  });

  it("shows an empty message when nothing matches", async () => {
    const { user } = setup();
    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    await user.type(screen.getByRole("combobox"), "zzzz");
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    expect(screen.getByText("Nenhum resultado")).toBeInTheDocument();
  });
});
