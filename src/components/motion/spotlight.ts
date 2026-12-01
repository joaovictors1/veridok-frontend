"use client";

import { useCallback, useRef, type PointerEvent, type RefObject } from "react";
import { spotlightPosition } from "@/lib/pointer";

/**
 * Tracks the pointer over an element and writes `--spot-x` / `--spot-y` (percent) on it, with no React state.
 * Pair with the `data-spotlight` attribute (see globals.css).
 */
export function useSpotlight<T extends HTMLElement>(): {
  ref: RefObject<T | null>;
  onPointerMove: (e: PointerEvent<T>) => void;
} {
  const ref = useRef<T | null>(null);
  const onPointerMove = useCallback((e: PointerEvent<T>) => {
    const el = ref.current;
    if (!el) return;
    const p = spotlightPosition(el.getBoundingClientRect(), e.clientX, e.clientY);
    el.style.setProperty("--spot-x", `${p.x}%`);
    el.style.setProperty("--spot-y", `${p.y}%`);
  }, []);
  return { ref, onPointerMove };
}
