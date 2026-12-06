"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** Routes already shown in this tab: their entrance and counters play once, then the page just appears. */
const visited = new Set<string>();

/**
 * Whether this is the first time the current route renders in this tab. Fixed for the component's
 * lifetime; the server and the first client render both say "first", so hydration matches.
 */
export function useFirstVisit(): boolean {
  const pathname = usePathname() ?? "";
  const [first] = useState(() => !visited.has(pathname));
  useEffect(() => {
    visited.add(pathname);
  }, [pathname]);
  return first;
}

/** Test hook: forget the visited routes. */
export function resetVisited() {
  visited.clear();
}
