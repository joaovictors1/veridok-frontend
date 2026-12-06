// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui";
import { IntegrityView } from "../integrity-view";

describe("IntegrityView", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("leaves no timer behind after a scan once unmounted", async () => {
    const { unmount } = render(
      <ToastProvider>
        <IntegrityView />
      </ToastProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /verificar agora/i }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
