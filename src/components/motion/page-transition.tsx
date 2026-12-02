"use client";

import { usePathname } from "next/navigation";
import { ViewTransition } from "react";
import type { ReactNode } from "react";

/** Links tagged with a direction slide; every other navigation gets a short fade. */
const MAP = { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "section-fade" } as const;

/** Route change inside a panel shell, animated by the browser's View Transitions API (CSS in globals.css). */
export function PageTransition({ children, className }: { children: ReactNode; className?: string }) {
  const pathname = usePathname();
  return (
    <ViewTransition key={pathname} enter={MAP} exit={MAP} default="none">
      <div className={className}>{children}</div>
    </ViewTransition>
  );
}
