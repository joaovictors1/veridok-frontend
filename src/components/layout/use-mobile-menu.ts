"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The panel sidebar as a modal menu on small screens: opening moves focus to its close button, the
 * content behind becomes inert (no Tab, no clicks) and the page stops scrolling; Esc or closing
 * returns focus to the menu button.
 */
export function useMobileMenu() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const content = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const behind = content.current;
    const opener = button.current;
    const previousOverflow = document.body.style.overflow;
    behind?.setAttribute("inert", "");
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      behind?.removeAttribute("inert");
      document.body.style.overflow = previousOverflow;
      opener?.focus();
    };
  }, [open]);

  return { open, setOpen, button, closeButton, content };
}
