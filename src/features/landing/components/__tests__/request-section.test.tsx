// @vitest-environment happy-dom
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RequestSection } from "../request-section";

describe("RequestSection", () => {
  it("has no photograph and lists what happens next", () => {
    const { container } = render(
      <RequestSection service="" onServiceChange={() => {}} serviceFieldRef={{ current: null }} />,
    );
    expect(container.querySelector("img")).toBeNull();
    const list = screen.getByRole("list", { name: "O que acontece depois" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);
  });
});
