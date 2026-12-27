// @vitest-environment happy-dom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/request";
import { sendSupplement } from "../../api/client-api";
import { uploadFile } from "../../api/upload-file";
import type { ClientCase, ClientCaseDetail, Upload } from "../../api/types";
import { useSupplementDialog } from "../supplement-dialog";

vi.mock("../../api/client-api");
vi.mock("../../api/upload-file");

const SHA = "ab".repeat(32);

function Harness() {
  const { open, dialog } = useSupplementDialog();
  return (
    <>
      <button onClick={() => open({ id: "c-1", code: "VD-1046" } as ClientCase)}>abrir</button>
      {dialog}
    </>
  );
}

async function send() {
  render(<Harness />);
  fireEvent.click(screen.getByText("abrir"));
  const input = document.querySelector<HTMLInputElement>('input[type="file"]')!;
  const transfer = new DataTransfer();
  transfer.items.add(new File(["x"], "pranchas.pdf", { type: "application/pdf" }));
  input.files = transfer.files;
  await act(async () => {
    fireEvent.submit(input.form!);
  });
}

it("turns into a sealed receipt with the file's hash after sending", async () => {
  vi.mocked(uploadFile).mockResolvedValue({ id: "up-1", sha256: SHA } as Upload);
  vi.mocked(sendSupplement).mockResolvedValue({
    files: [{ name: "pranchas.pdf", sha256: SHA, receivedAt: "2026-12-27T15:00:00Z" }],
  } as ClientCaseDetail);
  await send();

  expect(sendSupplement).toHaveBeenCalledWith("c-1", "up-1");
  expect(screen.getByRole("heading", { name: "Complemento recebido" })).toBeTruthy();
  expect(screen.getByText(SHA)).toBeTruthy();
  expect(screen.getByText("12:00")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Cancelar" })).toBeNull();
});

it("says why the file was refused and keeps the dialog open", async () => {
  vi.mocked(uploadFile).mockRejectedValue(new ApiError(400, "O conteúdo não corresponde a um formato aceito"));
  await send();
  expect(screen.getByRole("alert")).toHaveTextContent("O conteúdo não corresponde");
  expect(screen.getByRole("button", { name: "Enviar" })).toBeTruthy();
});
