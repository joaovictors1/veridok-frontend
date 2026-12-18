"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode, RefObject } from "react";
import styles from "./reveal.module.css";

type Tag = "div" | "section" | "li" | "p" | "h2" | "article" | "header";

interface RevealProps {
  as?: Tag;
  /** Anchor id, e.g. for in-page links. */
  id?: string;
  /** Stagger index; delay is index * 100ms, capped at 100ms between items per the spec. */
  index?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/**
 * Fades/slides content in once when it enters the viewport.
 * Content is fully visible until JS arms the effect, so nothing stays hidden if scripts fail.
 * Elements already in view at mount are left as they are.
 */
export function Reveal({ as = "div", id, index = 0, className = "", style, children }: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;

    el.dataset.reveal = "hidden";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.dataset.reveal = "shown";
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const Tag = as as "div";
  return (
    <Tag
      ref={ref as RefObject<HTMLDivElement | null>}
      id={id}
      className={`${styles.reveal} ${className}`}
      style={{ ...style, transitionDelay: `${Math.min(index, 4) * 100}ms` }}
    >
      {children}
    </Tag>
  );
}

/** Marks a container "in view" (once) so CSS can animate its children, e.g. timeline lines. */
export function useInViewOnce<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.dataset.inview = "true";
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return ref;
}
