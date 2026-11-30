// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui";
import { IntegrityView } from "../integrity-view";

describe("IntegrityView", () => {
  const nativeAnimate = Element.prototype.animate;

  beforeEach(() => {
    vi.useFakeTimers();
    // happy-dom rejects `Animation.finished` when motion cancels a WAAPI animation on unmount (an unhandled
    // AbortError that real browsers swallow). Without `animate`, motion falls back to its JS timeline.
    Reflect.deleteProperty(Element.prototype, "animate");
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    Element.prototype.animate = nativeAnimate;
  });

  it("leaves no timer behind after a scan once unmounted", async () => {
    const { unmount } = render(
      <ToastProvider>
        <IntegrityView />
      </ToastProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /verificar todos/i }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
