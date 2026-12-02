// @vitest-environment happy-dom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EmptyState } from "../empty-state";

describe("EmptyState", () => {
  it("renders the title and the illustration", () => {
    const { container } = render(<EmptyState title="Não encontrado">Texto</EmptyState>);
    expect(screen.getByRole("heading", { name: "Não encontrado" })).toBeInTheDocument();
    expect(container.querySelector("svg")).not.toBeNull();
  });
});
