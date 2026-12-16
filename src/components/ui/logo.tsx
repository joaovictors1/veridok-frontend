import Link from "next/link";
import { useId, type MouseEventHandler } from "react";
import { CHECK_PATH, DOK_PATH, SHIELD_PATH, VERI_PATH } from "./brand-paths";
import styles from "./logo.module.css";

interface LogoProps {
  href?: string;
  /** "light" for white surfaces, "dark" for navy/ink surfaces. */
  variant?: "light" | "dark";
  suffix?: string;
  size?: "md" | "sm";
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

/** The official shield (public/brand/veridok-icone.svg), drawn inline so its gradients work on any surface. */
export function BrandShield({ height = 32, className }: { height?: number; className?: string }) {
  // Several shields can share a page (header, footer, hero): every gradient/filter id must be unique.
  const id = useId().replace(/:/g, "");
  const ref = (name: string) => `url(#${id}-${name})`;
  return (
    <svg
      className={className}
      width={(height * 536) / 580}
      height={height}
      viewBox="118 264 536 580"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={SHIELD_PATH} />
        </clipPath>
        <linearGradient id={`${id}-left`} x1="0" y1="274" x2="0" y2="828" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#0b67f5" />
          <stop offset="0.5" stopColor="#0157e4" />
          <stop offset="1" stopColor="#0140c6" />
        </linearGradient>
        <linearGradient id={`${id}-right`} x1="0" y1="274" x2="0" y2="828" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#062e7c" />
          <stop offset="0.5" stopColor="#01246a" />
          <stop offset="1" stopColor="#011855" />
        </linearGradient>
        <linearGradient id={`${id}-rim`} x1="129" y1="274" x2="639" y2="828" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.45" />
          <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.12" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-check`} x1="0" y1="380" x2="0" y2="690" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#f7f7fa" />
          <stop offset="0.6" stopColor="#e4e4e9" />
          <stop offset="1" stopColor="#d4d5dc" />
        </linearGradient>
        <filter id={`${id}-soft`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id={`${id}-shadow`} x="-20%" y="-20%" width="140%" height="150%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="7" />
          <feOffset dx="4" dy="9" result="b" />
          <feFlood floodColor="#000d33" floodOpacity="0.55" />
          <feComposite in2="b" operator="in" />
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g clipPath={ref("clip")}>
        <rect x="124" y="269" width="259.8" height="564" fill={ref("left")} />
        <rect x="383.5" y="269" width="260.5" height="564" fill={ref("right")} />
        <path d={SHIELD_PATH} fill="none" stroke={ref("rim")} strokeWidth="26" filter={ref("soft")} />
        <path d={SHIELD_PATH} fill="none" stroke="#000c30" strokeOpacity="0.35" strokeWidth="8" filter={ref("soft")} />
      </g>
      <path d={CHECK_PATH} fill={ref("check")} filter={ref("shadow")} />
    </svg>
  );
}

/** The official wordmark: "Veri" in brand blue, "dok" in navy (lightened on dark surfaces). */
function Wordmark({ height }: { height: number }) {
  return (
    <svg
      className={styles.word}
      width={(height * 812) / 186}
      height={height}
      viewBox="670 455 812 186"
      aria-hidden="true"
    >
      <path d={VERI_PATH} fill="var(--logo-veri)" fillRule="evenodd" />
      <path d={DOK_PATH} fill="var(--logo-dok)" fillRule="evenodd" />
    </svg>
  );
}

export function Logo({ href = "/", variant = "light", suffix, size = "md", onClick }: LogoProps) {
  const dark = variant === "dark";
  const height = size === "sm" ? 28 : 34;
  return (
    <Link
      href={href}
      className={`${styles.logo} ${dark ? styles.dark : ""} ${styles[size]}`}
      aria-label="Veridok"
      onClick={onClick}
    >
      <BrandShield height={height} className={styles.mark} />
      <Wordmark height={Math.round(height * 0.62)} />
      {suffix && <small className={styles.suffix}>{suffix}</small>}
    </Link>
  );
}
