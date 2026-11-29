"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const KEY = "veridok-theme";
const listeners = new Set<() => void>();

function read(): Theme {
  try {
    return localStorage.getItem(KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

/**
 * The panels' light/dark theme, remembered in localStorage. While a panel shell is mounted it sets
 * data-theme on <html> (so portaled modals and toasts follow it); leaving the panel clears it, so the
 * public landing always renders in its own design. The server renders light.
 */
export function usePanelTheme() {
  const theme = useSyncExternalStore(subscribe, read, () => "light" as Theme);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    return () => {
      delete root.dataset.theme;
    };
  }, [theme]);

  const toggle = useCallback(() => {
    const next: Theme = read() === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* private mode: the theme still changes for this visit */
    }
    listeners.forEach((l) => l());
  }, []);

  return { theme, toggle };
}
