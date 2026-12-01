"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Magnetic } from "@/components/motion";
import { Logo } from "@/components/ui";
import { NAV_LINKS } from "../content";
import styles from "./site-header.module.css";

const FOCUSABLE = "a[href], button:not([disabled])";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Menu: Escape closes, focus stays inside the overlay and returns to the button.
  useEffect(() => {
    if (!open) return;
    const button = buttonRef.current;
    const overlay = overlayRef.current;
    document.body.style.overflow = "hidden";
    overlay?.querySelector<HTMLElement>(FOCUSABLE)?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key !== "Tab" || !overlay || !button) return;
      const items = [button, ...Array.from(overlay.querySelectorAll<HTMLElement>(FOCUSABLE))];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      button?.focus();
    };
  }, [open]);

  const compact = scrolled && !open;

  return (
    <>
      <header className={`${styles.header} ${compact ? styles.compact : ""} ${open ? styles.menuOpen : ""}`}>
        <div className={styles.inner}>
          <Logo href="/" variant={compact ? "light" : "dark"} />

          <nav className={styles.nav} aria-label="Principal">
            {NAV_LINKS.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>

          <div className={styles.actions}>
            <Link href="/client/login" className={styles.clientLink}>
              Área do cliente
            </Link>
            <Magnetic>
              <a href="#solicitar" className={styles.cta}>
                Solicitar análise
              </a>
            </Magnetic>
          </div>

          <button
            ref={buttonRef}
            type="button"
            className={styles.menuButton}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="sr-only">{open ? "Fechar menu" : "Abrir menu"}</span>
            <span className={styles.bars} aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </div>
      </header>

      <div
        id="mobile-menu"
        ref={overlayRef}
        className={`${styles.overlay} ${open ? styles.overlayOpen : ""}`}
        aria-hidden={!open}
        inert={!open}
      >
        <nav aria-label="Menu móvel">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
          <Link href="/client/login">Área do cliente</Link>
          <a href="#solicitar" className={styles.overlayCta} onClick={() => setOpen(false)}>
            Solicitar análise
          </a>
        </nav>
      </div>
    </>
  );
}
