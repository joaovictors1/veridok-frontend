// @vitest-environment happy-dom
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { webcrypto } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as integrity from "../../lib/integrity";
import { IntegrityBench } from "../integrity-bench";

/** Lets a test take over sha256Hex (to resolve results out of order); null = the real one. */
let hashOverride: ((data: string | ArrayBuffer) => Promise<string>) | null = null;
vi.mock("../../lib/integrity", async (importOriginal) => {
  const real = await importOriginal<typeof integrity>();
  return { ...real, sha256Hex: (data: string | ArrayBuffer) => (hashOverride ?? real.sha256Hex)(data) };
});

beforeEach(() => {
  vi.stubGlobal("crypto", webcrypto);
});
afterEach(() => {
  hashOverride = null;
  vi.unstubAllGlobals();
});

const status = () => screen.getByTestId("integrity-status");

describe("IntegrityBench", () => {
  it("começa idêntico ao original e conta os caracteres que mudam", async () => {
    render(<IntegrityBench />);
    expect(await screen.findByText("Idêntico ao original")).toBeTruthy();
    await userEvent.type(screen.getByRole("textbox", { name: /Recibo/ }), "!");
    expect(await screen.findByText(/de 64 caracteres mudaram/)).toBeTruthy();
    expect(document.querySelectorAll("mark").length).toBeGreaterThan(0);
    await userEvent.click(screen.getByRole("button", { name: "Restaurar original" }));
    expect(await screen.findByText("Idêntico ao original")).toBeTruthy();
  });

  it("ignora um resultado antigo que chega depois do atual", async () => {
    render(<IntegrityBench />);
    await screen.findByText("Idêntico ao original");
    // The receipt's real hash, taken before the override makes every digest wait.
    const original = await integrity.sha256Hex(
      "Recibo. Declaro que recebi de Ana Souza a quantia de R$ 12.500,00 (doze mil e quinhentos reais), referente à venda do veículo. Aracaju, 3 de março de 2025.",
    );
    const pending: Array<(hash: string) => void> = [];
    hashOverride = () => new Promise((resolve) => pending.push(resolve));
    const box = screen.getByRole("textbox", { name: /Recibo/ });
    fireEvent.change(box, { target: { value: "primeiro" } });
    fireEvent.change(box, { target: { value: "segundo" } });
    expect(pending).toHaveLength(2);
    await act(async () => pending[1]("b".repeat(64)));
    await act(async () => pending[0]("a".repeat(64)));
    expect(screen.getByTestId("integrity-current").textContent).toBe("b".repeat(64));
    const differing = [...original].filter((ch) => ch !== "b").length;
    expect(status().textContent).toBe(`${differing} de 64 caracteres mudaram`);
  });

  it("recusa arquivo acima de 100 MB e aceita arquivo vazio", async () => {
    render(<IntegrityBench />);
    const input = screen.getByLabelText("Calcular o hash de um arquivo seu");
    const big = new File(["x"], "grande.bin");
    Object.defineProperty(big, "size", { value: integrity.MAX_FILE_BYTES + 1 });
    fireEvent.change(input, { target: { files: [big] } });
    expect(
      await screen.findByText("Arquivo acima de 100 MB. Para arquivos grandes, use a área do cliente."),
    ).toBeTruthy();

    fireEvent.change(input, { target: { files: [new File([], "vazio.txt")] } });
    expect(await screen.findByText(/e3b0c44298fc1c149afbf4c8996fb924/)).toBeTruthy();
    expect(screen.getByText(/0 B/)).toBeTruthy();
    expect(screen.queryByText(/Arquivo acima de 100 MB/)).toBeNull();
  });

  it("avisa quando o navegador não calcula hash", () => {
    vi.stubGlobal("crypto", {});
    render(<IntegrityBench />);
    expect(screen.getByText("Este navegador não permite calcular o hash nesta página.")).toBeTruthy();
  });
});
