// @vitest-environment happy-dom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HeroProof } from "../hero-proof";

describe("HeroProof", () => {
  it("describes the demo case as an image and labels it fictional", () => {
    render(<HeroProof />);
    const img = screen.getByRole("img", { name: /Prévia ilustrativa da área do cliente/ });
    expect(img).toHaveTextContent("VD-1042");
    expect(img).toHaveTextContent("íntegro");
    expect(img).toHaveTextContent(/dados fictícios/);
  });

  it("draws no photo layer without a plate", () => {
    const { container } = render(<HeroProof />);
    expect(container.querySelector("[data-plate]")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
  });
});
