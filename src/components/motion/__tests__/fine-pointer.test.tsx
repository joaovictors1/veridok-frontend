// @vitest-environment happy-dom
import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Magnetic } from "../magnetic";
import { useFinePointer } from "../fine-pointer";
import { useSpotlight } from "../spotlight";

function mockMedia(fine: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: query.includes("hover: hover") ? fine : false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}

afterEach(() => vi.unstubAllGlobals());

describe("useFinePointer", () => {
  it("is false with a coarse pointer and true with a fine one", () => {
    mockMedia(false);
    expect(renderHook(() => useFinePointer()).result.current).toBe(false);
    mockMedia(true);
    expect(renderHook(() => useFinePointer()).result.current).toBe(true);
  });
});

describe("Magnetic", () => {
  it("does not move the child with a coarse pointer", () => {
    mockMedia(false);
    render(
      <Magnetic>
        <button>Ir</button>
      </Magnetic>,
    );
    const wrapper = screen.getByRole("button", { name: "Ir" }).parentElement!;
    wrapper.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 40 }) as DOMRect;
    fireEvent.pointerMove(wrapper, { clientX: 100, clientY: 20 });
    expect(wrapper.style.transform).not.toMatch(/translate/);
  });
});

describe("Magnetic with a fine pointer", () => {
  it("moves the child toward the pointer", async () => {
    mockMedia(true);
    render(
      <Magnetic>
        <button>Ir</button>
      </Magnetic>,
    );
    const wrapper = screen.getByRole("button", { name: "Ir" }).parentElement!;
    wrapper.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 40 }) as DOMRect;
    fireEvent.pointerMove(wrapper, { clientX: 100, clientY: 20 });
    await waitFor(() => expect(wrapper.style.transform).toMatch(/translateX\(/));
  });
});

describe("useSpotlight", () => {
  it("writes --spot-x/--spot-y on the element", () => {
    const { result } = renderHook(() => useSpotlight<HTMLDivElement>());
    const el = document.createElement("div");
    el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 100 }) as DOMRect;
    result.current.ref.current = el;
    act(() => {
      result.current.onPointerMove({ clientX: 50, clientY: 25 } as never);
    });
    expect(el.style.getPropertyValue("--spot-x")).toBe("25%");
    expect(el.style.getPropertyValue("--spot-y")).toBe("25%");
  });
});
