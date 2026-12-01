import Lenis from "lenis";
import "lenis/dist/lenis.css";

let active: Lenis | null = null;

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
    const hash = link?.getAttribute("href");
    if (!hash || hash.length < 2 || !document.getElementById(decodeURIComponent(hash.slice(1)))) return;
    e.preventDefault();
    history.pushState(null, "", hash);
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

/** Freezes smooth scrolling while a modal surface (mobile menu) is open. */
export function setSmoothScrollPaused(paused: boolean) {
  if (!active) return;
  if (paused) active.stop();
  else active.start();
}
