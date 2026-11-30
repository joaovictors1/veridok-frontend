"use client";

import { useCallback, useSyncExternalStore } from "react";

const KEY = "veridok-sidebar";
const listeners = new Set<() => void>();

function read(): boolean {
  try {
    return localStorage.getItem(KEY) === "collapsed";
  } catch {
    return false;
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

/** Whether the desktop sidebar is collapsed to icons, remembered in localStorage. The server renders expanded. */
export function useSidebarCollapse() {
  const collapsed = useSyncExternalStore(subscribe, read, () => false);

  const toggle = useCallback(() => {
    try {
      localStorage.setItem(KEY, read() ? "expanded" : "collapsed");
    } catch {
      /* private mode: the sidebar stays as it is */
    }
    listeners.forEach((l) => l());
  }, []);

  return { collapsed, toggle };
}
