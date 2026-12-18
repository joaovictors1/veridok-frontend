// @vitest-environment happy-dom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PracticeAreas } from "../practice-areas";

describe("PracticeAreas", () => {
  it("lista seis áreas e dá um botão a cada especialidade das áreas compostas", async () => {
    const onSelect = vi.fn();
    render(<PracticeAreas onSelect={onSelect} />);
    expect(document.getElementById("area-medica")).toBeTruthy();
    expect(document.getElementById("especialidade-civel")).toBeTruthy();
    // An area with a single specialty: the row itself is the button.
    expect(document.getElementById("especialidade-medica")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: /Liquidação de sentença cível/ }));
    expect(onSelect).toHaveBeenCalledWith("civel");
    await userEvent.click(screen.getByRole("button", { name: /Forense digital/ }));
    expect(onSelect).toHaveBeenLastCalledWith("digital");
  });

  it("o título bate com os números dos dados", () => {
    render(<PracticeAreas onSelect={() => {}} />);
    expect(screen.getByRole("heading", { level: 2, name: /central/ }).textContent).toBe(
      "Uma central, seis áreas, dez especialidades.",
    );
  });
});
