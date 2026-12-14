// @vitest-environment happy-dom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CaseRecord } from "@/types/domain";
import { CaseTrack } from "../case-track";

vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    disconnect() {}
    unobserve() {}
  },
);

const record = { id: "VD-1042", status: "examination" } as CaseRecord;

describe("CaseTrack idle", () => {
  afterEach(cleanup);

  it("marks the root idle so the current dot stops pulsing", () => {
    const { container } = render(<CaseTrack record={record} share={false} idle />);
    expect((container.firstElementChild as HTMLElement).className).toMatch(/idle/);
  });

  it("keeps the pulse by default", () => {
    const { container } = render(<CaseTrack record={record} share={false} />);
    expect((container.firstElementChild as HTMLElement).className).not.toMatch(/idle/);
  });
});
