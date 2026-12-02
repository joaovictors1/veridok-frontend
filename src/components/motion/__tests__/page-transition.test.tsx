// @vitest-environment happy-dom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import "@/test/next-mocks";
import { Button } from "@/components/ui";
import { NAV_FORWARD } from "@/lib/view-transitions";
import { PageTransition } from "../page-transition";

describe("PageTransition", () => {
  it("renders its children when the browser has no startViewTransition", () => {
    expect("startViewTransition" in document).toBe(false);
    render(<PageTransition>conteúdo</PageTransition>);
    expect(screen.getByText("conteúdo")).toBeInTheDocument();
  });

  it("applies the wrapper class", () => {
    render(<PageTransition className="wrap">x</PageTransition>);
    expect(screen.getByText("x")).toHaveClass("wrap");
  });
});

describe("Button transitionTypes", () => {
  it("passes the transition types to the link", () => {
    render(
      <Button href="/x" transitionTypes={[NAV_FORWARD]}>
        ir
      </Button>,
    );
    expect(screen.getByRole("link", { name: "ir" })).toHaveAttribute("data-transition-types", "nav-forward");
  });
});
