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

/** Mirrors the state on <html> so the CSS (and the pre-paint script in the root layout) agree with React. */
function syncAttribute() {
  if (read()) document.documentElement.dataset.sidebar = "collapsed";
  else delete document.documentElement.dataset.sidebar;
}

function subscribe(onChange: () => void) {
  const onStorage = () => {
    syncAttribute();
    onChange();
  };
  listeners.add(onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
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
    syncAttribute();
    listeners.forEach((l) => l());
  }, []);

  return { collapsed, toggle };
}
