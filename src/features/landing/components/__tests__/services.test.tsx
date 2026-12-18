// @vitest-environment happy-dom
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Services } from "../services";

describe("Services", () => {
  it("mostra em cada card exemplos de áreas diferentes, sem se limitar à grafotecnia", () => {
    render(<Services onSelect={() => {}} />);
    const cards = screen.getAllByRole("button");
    expect(cards).toHaveLength(4);
    expect(within(cards[0]).getByText("Cálculo · prontuário · arquivo digital · assinatura")).toBeTruthy();
    for (const card of cards) expect(card.textContent).not.toMatch(/grafot/i);
  });
});
