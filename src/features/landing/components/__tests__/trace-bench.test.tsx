// @vitest-environment happy-dom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TraceBench } from "../trace-bench";

describe("TraceBench", () => {
  it("opens on the fictitious example with its readings", () => {
    render(<TraceBench />);
    expect(screen.getByRole("img", { name: /assinatura fictícia de exemplo/ })).toBeTruthy();
    expect(screen.getByText("Levantamentos da caneta")).toBeTruthy();
    expect(screen.getByText(/mouse e dedo não registram pressão/)).toBeTruthy();
    expect(screen.getByRole("slider", { name: /Posição na reprodução/ })).toBeTruthy();
  });

  it("switches to the writing sheet and back, without enabling analysis before there is ink", () => {
    render(<TraceBench />);
    fireEvent.click(screen.getByRole("button", { name: /Escrever no quadro/ }));
    expect(screen.getByRole("img", { name: /Quadro para escrever/ })).toBeTruthy();
    expect((screen.getByRole("button", { name: "Ver o que o traço mostra" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Voltar ao exemplo" }));
    expect(screen.getByRole("img", { name: /assinatura fictícia/ })).toBeTruthy();
  });

  it("says the writing stays on the device", () => {
    render(<TraceBench />);
    expect(screen.getByText(/nada é enviado nem guardado/)).toBeTruthy();
  });
});
