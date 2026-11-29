"use client";

import { useEffect, useRef } from "react";

/**
 * Gentle parallax for a decorative element. Runs only while the host is on screen
 * and never moves more than `amplitude` pixels.
 */
export function useParallax<T extends HTMLElement>(amplitude = 24) {
  const hostRef = useRef<HTMLElement | null>(null);
  const targetRef = useRef<T | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    const target = targetRef.current;
    if (!host || !target) return;

    let visible = true;
    let frame = 0;

    const update = () => {
      frame = 0;
      if (!visible) return;
      const rect = host.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -rect.top / Math.max(rect.height, 1)));
      target.style.setProperty("--parallax", `${(progress * amplitude).toFixed(2)}px`);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) onScroll();
    });
    observer.observe(host);
    window.addEventListener("scroll", onScroll, { passive: true });
    update();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [amplitude]);

  return { hostRef, targetRef };
}
