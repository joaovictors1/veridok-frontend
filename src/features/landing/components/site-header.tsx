"use client";

import Link from "next/link";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Magnetic, useSafeReducedMotion } from "@/components/motion";
import { Logo } from "@/components/ui";
import { NAV_LINKS } from "../content";
import { headerMode, pickActiveSection, type HeaderMode } from "../lib/header-mode";
import { scrollToTop, setSmoothScrollPaused } from "../lib/smooth-scroll";
import { AreasMenu } from "./areas-menu";
import styles from "./site-header.module.css";

const SECTION_IDS = [
  "areas",
  "servicos",
  "integridade",
  "equipe",
  "como-funciona",
  "ebook",
  "area-do-cliente",
  "duvidas",
  "solicitar",
];
// Anchors land 152px below the section top (scroll-margin + scroll-padding); the active line sits just past that.
const ACTIVE_OFFSET = 200;
const FOCUSABLE = "a[href], button:not([disabled])";

export function SiteHeader() {
  const reduce = useSafeReducedMotion();
  const [mode, setMode] = useState<HeaderMode>("top");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  /** The desktop "Áreas" panel hangs from the header, so the header must not hide while it is open. */
  const areasOpenRef = useRef(false);
  const lastY = useRef(0);
  const sections = useRef<{ id: string; top: number }[]>([]);
  const { scrollY, scrollYProgress } = useScroll();
  const activeRef = useRef<string | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const updateActive = (next: string | null) => {
    if (activeRef.current === next) return;
    activeRef.current = next;
    setActiveId(next);
  };
  const overlayRef = useRef<HTMLDivElement>(null);

  // On the landing itself, "/" is the current URL and Next would do nothing: go back to the top instead.
  function onLogoClick(e: MouseEvent<HTMLAnchorElement>) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || window.location.pathname !== "/") return;
    e.preventDefault();
    if (window.location.hash || window.location.search) history.pushState(null, "", "/");
    setOpen(false);
    scrollToTop(reduce);
  }

  // Section tops are measured once per layout change, not per scroll frame.
  useEffect(() => {
    const measure = () => {
      sections.current = SECTION_IDS.flatMap((id) => {
        const el = document.getElementById(id);
        return el ? [{ id, top: el.getBoundingClientRect().top + window.scrollY }] : [];
      });
      updateActive(pickActiveSection(sections.current, window.scrollY, ACTIVE_OFFSET));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    return () => observer.disconnect();
  }, []);

  // Only React state that changes rarely (mode, active section) is set from the scroll stream.
  useMotionValueEvent(scrollY, "change", (y) => {
    const auto = headerMode(mode, lastY.current, y, 80, reduce);
    const next = openRef.current || (areasOpenRef.current && auto === "hidden") ? "visible" : auto;
    lastY.current = y;
    setMode((prev) => (prev === next ? prev : next));
    updateActive(pickActiveSection(sections.current, y, ACTIVE_OFFSET));
  });

  // Menu: Escape closes, focus stays inside the overlay and returns to the button.
  useEffect(() => {
    if (!open) return;
    const button = buttonRef.current;
    const overlay = overlayRef.current;
    document.body.style.overflow = "hidden";
    setSmoothScrollPaused(true);
    overlay?.querySelector<HTMLElement>(FOCUSABLE)?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (e.defaultPrevented) return; // the "Áreas" list closed itself first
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
      setSmoothScrollPaused(false);
      button?.focus();
    };
  }, [open]);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  const compact = mode !== "top" && !open;

  return (
    <>
      <header
        className={`${styles.header} ${compact ? styles.compact : ""} ${open ? styles.menuOpen : ""}`}
        data-mode={open ? "visible" : mode}
        onFocus={() => setMode((m) => (m === "hidden" ? "visible" : m))}
      >
        <div className={styles.inner}>
          <Logo href="/" variant={compact ? "light" : "dark"} onClick={onLogoClick} />

          <nav className={styles.nav} aria-label="Principal">
            <AreasMenu
              variant="bar"
              current={activeId === "areas"}
              onOpenChange={(o) => {
                areasOpenRef.current = o;
              }}
            />
            {NAV_LINKS.map((l) => (
              <a key={l.href} href={l.href} aria-current={activeId === l.href.slice(1) ? "true" : undefined}>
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
        <span className={styles.progressTrack} aria-hidden="true">
          <motion.span className={styles.progress} style={{ scaleX: scrollYProgress }} />
        </span>
      </header>

      <div
        id="mobile-menu"
        ref={overlayRef}
        className={`${styles.overlay} ${open ? styles.overlayOpen : ""}`}
        aria-hidden={!open}
        inert={!open}
      >
        <nav aria-label="Menu móvel">
          <AreasMenu variant="overlay" onNavigate={() => setOpen(false)} />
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
