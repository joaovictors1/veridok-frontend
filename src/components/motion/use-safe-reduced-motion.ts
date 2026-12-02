"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

/**
 * The visitor's reduce-motion preference, hydration-safe: the server and the first client render
 * both read `false`, then React re-renders with the real value. (motion's own useReducedMotion reads
 * matchMedia during the first client render, so server and client markup diverge.)
 * Content hidden by an entrance before hydration is shown by the CSS guard in globals.css.
 */
export function useSafeReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
