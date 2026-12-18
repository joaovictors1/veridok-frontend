// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { demoStore } from "@/store/demo-store";
import { useSupplementDialog } from "../supplement-dialog";

function Harness() {
  const { open, dialog } = useSupplementDialog();
  return (
    <>
      <button onClick={() => open("VD-1046")}>abrir</button>
      {dialog}
    </>
  );
}

describe("supplement dialog", () => {
  afterEach(cleanup);

  it("turns into a sealed receipt with the file's hash after sending", async () => {
    render(<Harness />);
    fireEvent.click(screen.getByText("abrir"));
    const input = document.querySelector<HTMLInputElement>('input[type="file"]')!;
    const file = new File(["x"], "pranchas.pdf", { type: "application/pdf" });
    const transfer = new DataTransfer();
    transfer.items.add(file);
    input.files = transfer.files;
    await act(async () => {
      fireEvent.submit(input.form!);
    });
    await screen.findByRole("heading", { name: "Complemento recebido" });

    expect(screen.getByRole("heading", { name: "Complemento recebido" })).toBeTruthy();
    const sent = demoStore.db.files.find((f) => f.caseId === "VD-1046" && f.name === "pranchas.pdf")!;
    expect(screen.getByText(sent.sha256)).toBeTruthy();
    // SHA-256 of "x": the real bytes of the picked file, not an illustrative hash.
    expect(sent.sha256).toBe("2d711642b726b04401627ca9fbac32f5c8530fb1903cc4db02258717921a4881");
    expect(screen.getByRole("button", { name: "Pronto" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Cancelar" })).toBeNull();
  });

  it("refuses an empty file and keeps the dialog open", async () => {
    render(<Harness />);
    fireEvent.click(screen.getByText("abrir"));
    const input = document.querySelector<HTMLInputElement>('input[type="file"]')!;
    const transfer = new DataTransfer();
    transfer.items.add(new File([], "vazio.pdf", { type: "application/pdf" }));
    input.files = transfer.files;
    await act(async () => {
      fireEvent.submit(input.form!);
    });
    expect(await screen.findByText("O arquivo está vazio. Escolha outro arquivo.")).toBeTruthy();
    expect(demoStore.db.files.some((f) => f.name === "vazio.pdf")).toBe(false);
  });
});
