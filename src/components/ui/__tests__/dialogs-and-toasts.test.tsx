// @vitest-environment happy-dom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { DialogPresence } from "../dialog-presence";
import { ConfirmDialog } from "../modal";
import { ToastProvider, useToast, visibleToasts } from "../toast";

function Spawner() {
  const toast = useToast();
  return (
    <button
      onClick={() => {
        for (let i = 1; i <= 5; i++) toast(`Aviso ${i}`);
      }}
    >
      Disparar
    </button>
  );
}

describe("visibleToasts", () => {
  it("keeps the most recent items", () => {
    expect(visibleToasts([1, 2, 3, 4, 5])).toEqual([3, 4, 5]);
    expect(visibleToasts([1, 2], 3)).toEqual([1, 2]);
  });
});

describe("Toasts", () => {
  it("shows at most 3 and dismisses one with its close button", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <Spawner />
      </ToastProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Disparar" }));
    expect(screen.queryByText("Aviso 2")).toBeNull();
    expect(screen.getByText("Aviso 5")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Fechar aviso" })).toHaveLength(3);
    await user.click(screen.getAllByRole("button", { name: "Fechar aviso" })[0]);
    await waitFor(() => expect(screen.getAllByRole("button", { name: "Fechar aviso" })).toHaveLength(2));
  });
});

describe("Dialog exit", () => {
  it("closes on Escape, tolerates a second Escape and leaves the DOM", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    function Host() {
      const [open, setOpen] = useState(true);
      return (
        <DialogPresence>
          {open && (
            <ConfirmDialog
              key="d"
              title="Confirmar"
              onClose={() => {
                onClose();
                setOpen(false);
              }}
              onConfirm={() => undefined}
            />
          )}
        </DialogPresence>
      );
    }
    render(<Host />);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("ignores submit and keys while exiting", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onClose = vi.fn();
    function Host() {
      const [open, setOpen] = useState(true);
      return (
        <DialogPresence>
          {open && (
            <ConfirmDialog
              key="d"
              title="Confirmar"
              onClose={() => {
                onClose();
                setOpen(false);
              }}
              onConfirm={onConfirm}
            />
          )}
        </DialogPresence>
      );
    }
    render(<Host />);
    const dialog = screen.getByRole("dialog");
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
    if (document.body.contains(dialog)) {
      fireEvent.submit(dialog);
      await user.keyboard("{Escape}");
    }
    expect(onConfirm).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});

describe("ConfirmDialog acknowledge", () => {
  it("blocks the action until the statement is ticked", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(
      <ConfirmDialog
        title="Aprovar"
        confirmLabel="Aprovar"
        acknowledge="Conferi o documento."
        onClose={() => {}}
        onConfirm={onConfirm}
      >
        <p>Corpo</p>
      </ConfirmDialog>,
    );
    await user.click(screen.getByRole("button", { name: "Aprovar" }));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("Marque a confirmação");

    await user.click(screen.getByRole("checkbox", { name: "Conferi o documento." }));
    await user.click(screen.getByRole("button", { name: "Aprovar" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
