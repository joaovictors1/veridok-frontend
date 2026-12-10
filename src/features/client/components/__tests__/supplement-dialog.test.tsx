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

    expect(screen.getByRole("heading", { name: "Complemento recebido" })).toBeTruthy();
    const sent = demoStore.db.files.find((f) => f.caseId === "VD-1046" && f.name === "pranchas.pdf")!;
    expect(screen.getByText(sent.sha256)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Pronto" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Cancelar" })).toBeNull();
  });
});
