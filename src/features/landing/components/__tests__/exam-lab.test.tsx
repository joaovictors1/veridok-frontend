// @vitest-environment happy-dom
import { render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ExamLab } from "../exam-lab";

describe("ExamLab", () => {
  it("starts with the three traces hidden", () => {
    render(<ExamLab />);
    const list = screen.getByRole("list", { name: "Vestígios" });
    expect(within(list).getAllByText("Ainda escondido.")).toHaveLength(3);
  });

  it("goes straight to the lamp when the ink cannot be drawn (no canvas, reduced motion)", async () => {
    const { container } = render(<ExamLab />);
    await waitFor(() => expect(container.querySelector("[data-phase]")?.getAttribute("data-phase")).toBe("lit"));
  });

  it("without WebGL, falls back to the raking-light photo with every trace shown", async () => {
    render(<ExamLab />);
    await waitFor(() => expect(screen.getByAltText(/sob luz rasante/)).toBeTruthy());
    const list = screen.getByRole("list", { name: "Vestígios" });
    expect(within(list).queryByText("Ainda escondido.")).toBeNull();
    expect(screen.queryByRole("group", { name: "Luz vinda" })).toBeNull();
  });
});
