"use client";

import { ChevronDown } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { PRACTICE_AREAS } from "../content";
import styles from "./areas-menu.module.css";

/** Hover intent: a short wait before opening, a longer one before closing (time to cross to the panel). */
const OPEN_DELAY = 90;
const CLOSE_DELAY = 220;
/** A click this soon after a hover opened the panel is the same intent, not a request to close it. */
const HOVER_CLICK_GRACE = 600;

interface AreasMenuProps {
  /** "bar": the desktop header (floating panel). "overlay": the mobile menu (panel in the flow). */
  variant: "bar" | "overlay";
  /** The visitor is reading the areas section. */
  current?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** A link was followed (the mobile menu closes itself on it). */
  onNavigate?: () => void;
}

/**
 * The header's "Áreas" entry: a disclosure (not an ARIA menu, these are plain links) listing every area
 * and, for areas that group several, their specialties. Links land on the anchors of the areas section.
 */
export function AreasMenu({ variant, current = false, onOpenChange, onNavigate }: AreasMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const onOpenChangeRef = useRef(onOpenChange);
  useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  }, [onOpenChange]);

  const openRef = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const hoverOpenedAt = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function toggle(next: boolean) {
    window.clearTimeout(timer.current);
    if (openRef.current === next) return;
    openRef.current = next;
    setOpen(next);
    onOpenChangeRef.current?.(next);
  }

  // Mouse only, desktop only: touch and the mobile overlay open by tapping.
  function onPointerEnter(e: ReactPointerEvent) {
    if (variant !== "bar" || e.pointerType !== "mouse") return;
    window.clearTimeout(timer.current);
    if (openRef.current) return;
    timer.current = window.setTimeout(() => {
      hoverOpenedAt.current = performance.now();
      toggle(true);
    }, OPEN_DELAY);
  }
  function onPointerLeave(e: ReactPointerEvent) {
    if (variant !== "bar" || e.pointerType !== "mouse") return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => toggle(false), CLOSE_DELAY);
  }
  function onButtonClick() {
    if (openRef.current && performance.now() - hoverOpenedAt.current < HOVER_CLICK_GRACE) return;
    toggle(!openRef.current);
  }

  // Escape returns focus to the button; a press anywhere outside closes the panel.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // Captured first and marked handled, so the mobile overlay's own Escape leaves the overlay open.
      e.preventDefault();
      toggle(false);
      buttonRef.current?.focus();
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) toggle(false);
    };
    document.addEventListener("keydown", onKeyDown, { capture: true });
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown, { capture: true });
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  function onBlur(e: FocusEvent<HTMLDivElement>) {
    if (open && e.relatedTarget && !rootRef.current?.contains(e.relatedTarget as Node)) toggle(false);
  }

  function follow() {
    toggle(false);
    onNavigate?.();
  }

  return (
    <div
      ref={rootRef}
      className={`${styles.root} ${styles[variant]}`}
      data-open={open ? "" : undefined}
      onBlur={onBlur}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      <button
        ref={buttonRef}
        type="button"
        className={styles.button}
        aria-expanded={open}
        aria-controls={panelId}
        data-current={current ? "" : undefined}
        onClick={onButtonClick}
      >
        Áreas
        <ChevronDown size={16} aria-hidden="true" className={styles.chevron} />
      </button>

      {/* Always mounted so it can animate out; inert while closed keeps it out of focus and the a11y tree. */}
      <div id={panelId} className={styles.panel} inert={!open}>
        <div className={styles.panelInner}>
          <ul className={styles.areas}>
            {PRACTICE_AREAS.map((area, i) => (
              <li key={area.key} className={styles.area} style={{ "--i": i } as CSSProperties}>
                <a href={`#area-${area.key}`} className={styles.areaLink} onClick={follow}>
                  {area.title}
                </a>
                <small className={styles.kicker}>{area.kicker}</small>
                {area.specialties.length > 1 && (
                  <ul className={styles.specialties}>
                    {area.specialties.map((s) => (
                      <li key={s.key}>
                        <a href={`#especialidade-${s.key}`} className={styles.specialtyLink} onClick={follow}>
                          {s.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <a href="#areas" className={styles.all} onClick={follow}>
            Ver todas as áreas
          </a>
        </div>
      </div>
    </div>
  );
}
