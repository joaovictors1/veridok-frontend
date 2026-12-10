// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui";
import { demoStore } from "@/store/demo-store";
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

  it("seals the last-check card when every file matches its registered hash", async () => {
    const tampered = demoStore.db.files.filter((f) => f.sha256 !== f.currentHash);
    const hashes = tampered.map((f) => f.currentHash);
    tampered.forEach((f) => (f.currentHash = f.sha256));
    try {
      render(
        <ToastProvider>
          <IntegrityView />
        </ToastProvider>,
      );
      fireEvent.click(screen.getByRole("button", { name: /verificar agora/i }));
      await act(async () => {
        await vi.advanceTimersByTimeAsync(20000);
      });
      expect(screen.getByText(/tudo confere/)).toBeTruthy();
    } finally {
      tampered.forEach((f, i) => (f.currentHash = hashes[i]));
    }
  });
});
