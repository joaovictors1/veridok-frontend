import Lenis from "lenis";
import "lenis/dist/lenis.css";

let active: Lenis | null = null;

/**
 * The id an in-page anchor click should smooth-scroll to, or null when the browser should handle it
 * (modified or non-primary clicks, already-handled events, new-window links, bare or malformed hashes).
 */
export function anchorTargetId(
  e: Pick<MouseEvent, "defaultPrevented" | "button" | "ctrlKey" | "metaKey" | "shiftKey" | "altKey">,
  link: Pick<HTMLAnchorElement, "getAttribute">,
): string | null {
  if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return null;
  if (link.getAttribute("target")) return null;
  const hash = link.getAttribute("href");
  if (!hash || hash.length < 2 || hash[0] !== "#") return null;
  try {
    return decodeURIComponent(hash.slice(1));
  } catch {
    return null;
  }
}

/**
 * Lenis for the landing only; `null` under reduced motion or on touch (native scroll stays).
 * The header offset comes from the sections' scroll-margin and html scroll-padding, which Lenis honours.
 */
export function createSmoothScroll(opts: { reduce: boolean; finePointer: boolean }): Lenis | null {
  if (opts.reduce || !opts.finePointer) return null;
  active = new Lenis({ lerp: 0.1, anchors: true, autoRaf: true });
  const instance = active;
  // Lenis scrolls to the anchor itself; cancel the browser's instant hash jump so the two don't fight.
  const onAnchorClick = (e: MouseEvent) => {
    const link = (e.target as Element | null)?.closest?.<HTMLAnchorElement>("a[href^='#']");
    const id = link && anchorTargetId(e, link);
    const target = id ? document.getElementById(id) : null;
    if (!link || !target) return;
    e.preventDefault();
    const hash = link.getAttribute("href")!;
    if (location.hash !== hash) history.pushState(null, "", hash);
    if (!target.hasAttribute("tabindex") && !target.matches("a[href], button, input, select, textarea")) {
      target.setAttribute("tabindex", "-1");
    }
    target.focus({ preventScroll: true });
  };
  document.addEventListener("click", onAnchorClick);
  const destroy = instance.destroy.bind(instance);
  instance.destroy = () => {
    document.removeEventListener("click", onAnchorClick);
    if (active === instance) active = null;
    destroy();
  };
  return instance;
}

/** Scrolls to an element through Lenis when active, natively otherwise. */
export function scrollToElement(target: HTMLElement | null) {
  if (!target) return;
  if (active) active.scrollTo(target);
  else target.scrollIntoView({ behavior: "smooth", block: "start" });
}

/** Back to the top of the page: through Lenis when active, natively otherwise (instant under reduced motion). */
export function scrollToTop(reduce: boolean) {
  if (active) active.scrollTo(0);
  else window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
}

/** Freezes smooth scrolling while a modal surface (mobile menu) is open. */
export function setSmoothScrollPaused(paused: boolean) {
  if (!active) return;
  if (paused) active.stop();
  else active.start();
}
