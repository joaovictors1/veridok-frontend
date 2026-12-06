"use client";

import { useCallback, useSyncExternalStore } from "react";

const KEY = "veridok-sidebar";
const listeners = new Set<() => void>();
/** This tab's choice, read once from storage; later writes from other tabs wait for the next page load. */
let choice: string | null | undefined;

/** Open by default so first-time visitors read the labels; a saved choice always wins. */
function read(): boolean {
  try {
    if (choice === undefined) choice = localStorage.getItem(KEY);
    return choice === "collapsed";
  } catch {
    return false;
  }
}

/** Test hook: read the saved choice again. */
export function resetSidebarChoice() {
  choice = undefined;
}

/** Mirrors the state on <html> so the CSS (and the pre-paint script in the root layout) agree with React. */
function syncAttribute() {
  if (read()) document.documentElement.dataset.sidebar = "collapsed";
  else delete document.documentElement.dataset.sidebar;
}

/**
 * Only this tab's own toggle moves the sidebar. Another tab collapsing or opening it is remembered for the
 * next page load, never applied under the visitor's cursor.
 */
function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

/**
 * Whether the desktop sidebar is the compact icon rail or open with labels, remembered in localStorage.
 * The server renders it open; the pre-paint script sets the collapsed attribute before the first paint.
 */
export function useSidebarCollapse() {
  const collapsed = useSyncExternalStore(subscribe, read, () => false);

  const toggle = useCallback(() => {
    choice = read() ? "expanded" : "collapsed";
    try {
      localStorage.setItem(KEY, choice);
    } catch {
      /* private mode: the sidebar stays as it is */
    }
    syncAttribute();
    listeners.forEach((l) => l());
  }, []);

  return { collapsed, toggle };
}
