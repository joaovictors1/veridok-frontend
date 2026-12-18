// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DEMO_CLIENT_ID } from "@/data/seed";
import * as hashing from "@/lib/sha256";
import { demoStore } from "@/store/demo-store";
import { VerifyPanel } from "../verify-panel";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const mine = () => demoStore.db.reports.filter((r) => demoStore.caseById(r.caseId)!.userId === DEMO_CLIENT_ID);
const pdfFile = (fileId: string, name = "laudo.pdf") => new File([demoStore.reportPdf(fileId)! as BlobPart], name);

describe("VerifyPanel", () => {
  it("keeps its live region in the page before the first result, so the result is announced", () => {
    render(<VerifyPanel userId={DEMO_CLIENT_ID} />);
    const region = screen.getByRole("status");
    expect(region.getAttribute("aria-live")).toBe("polite");
    const css = readFileSync("src/features/client/components/verify-panel.module.css", "utf8");
    expect(css).not.toMatch(/\.result:empty\s*\{[^}]*display:\s*none/);
  });

  it("recognizes the current version of a report", async () => {
    const report = mine().find((r) => r.versions.length === 1)!;
    render(<VerifyPanel userId={DEMO_CLIENT_ID} contextCaseId={report.caseId} />);
    await userEvent.upload(
      screen.getByLabelText("Escolher arquivo para verificar"),
      pdfFile(demoStore.reportFileId(report)),
    );
    expect(await screen.findByText("Laudo autêntico — versão vigente")).toBeTruthy();
    expect(screen.getByText(new RegExp(report.id))).toBeTruthy();
  });

  it("recognizes a replaced version and names the other case", async () => {
    const revised = mine().find((r) => r.versions.length === 2)!;
    render(<VerifyPanel userId={DEMO_CLIENT_ID} contextCaseId="VD-0000" />);
    await userEvent.upload(
      screen.getByLabelText("Escolher arquivo para verificar"),
      pdfFile(revised.versions[0].fileId),
    );
    expect(await screen.findByText("Laudo autêntico, mas substituído")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain(revised.caseId);
  });

  it("shows the hash of an empty file that matches nothing", async () => {
    render(<VerifyPanel userId={DEMO_CLIENT_ID} />);
    await userEvent.upload(screen.getByLabelText("Escolher arquivo para verificar"), new File([], "vazio.pdf"));
    expect(await screen.findByText("Não corresponde a nenhum laudo ou arquivo registrado")).toBeTruthy();
    expect(screen.getByText(/e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855/)).toBeTruthy();
  });

  it("refuses files above 100 MB without hashing", async () => {
    const spy = vi.spyOn(hashing, "sha256Async");
    render(<VerifyPanel userId={DEMO_CLIENT_ID} />);
    const big = new File(["x"], "grande.zip");
    Object.defineProperty(big, "size", { value: 101 * 1024 * 1024 });
    await userEvent.upload(screen.getByLabelText("Escolher arquivo para verificar"), big);
    expect(await screen.findByText("Arquivos acima de 100 MB não podem ser verificados aqui.")).toBeTruthy();
    expect(spy).not.toHaveBeenCalled();
  });

  it("hashes again when the same file is picked twice", async () => {
    const spy = vi.spyOn(hashing, "sha256Async");
    render(<VerifyPanel userId={DEMO_CLIENT_ID} />);
    const input = screen.getByLabelText<HTMLInputElement>("Escolher arquivo para verificar");
    const file = new File(["abc"], "a.txt");
    await userEvent.upload(input, file);
    await screen.findByText("Não corresponde a nenhum laudo ou arquivo registrado");
    expect(input.value).toBe("");
    await userEvent.upload(input, file);
    await vi.waitFor(() => expect(spy).toHaveBeenCalledTimes(2));
  });
});
