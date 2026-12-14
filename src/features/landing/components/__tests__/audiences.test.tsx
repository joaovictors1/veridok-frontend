// @vitest-environment happy-dom
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Audiences } from "../audiences";

describe("Audiences", () => {
  it("shows three audiences without testimonials or logos", () => {
    render(<Audiences onSelect={() => {}} />);
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "Advogados",
      "Escritórios",
      "Pessoas físicas",
    ]);
    expect(screen.queryByRole("img")).toBeNull();
    expect(document.querySelector("blockquote")).toBeNull();
  });

  it("selects a service from an audience card", async () => {
    const onSelect = vi.fn();
    render(<Audiences onSelect={onSelect} />);
    await userEvent.click(
      within(screen.getByRole("article", { name: "Pessoas físicas" })).getByRole("button", {
        name: /Laudo pericial grafotécnico/,
      }),
    );
    expect(onSelect).toHaveBeenCalledWith("report");
  });
});
