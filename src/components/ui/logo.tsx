import Link from "next/link";
import styles from "./logo.module.css";

interface LogoProps {
  href?: string;
  /** "light" for white surfaces, "dark" for navy/ink surfaces. */
  variant?: "light" | "dark";
  suffix?: string;
  size?: "md" | "sm";
}

export function Logo({ href = "/", variant = "light", suffix, size = "md" }: LogoProps) {
  const dark = variant === "dark";
  const height = size === "sm" ? 26 : 30;
  return (
    <Link href={href} className={`${styles.logo} ${dark ? styles.dark : ""} ${styles[size]}`}>
      <svg width={(height * 26) / 30} height={height} viewBox="0 0 26 30" aria-hidden="true">
        <path d="M13 1 25 5v11c0 7-5 11.5-12 13C6 27.5 1 23 1 16V5z" fill={dark ? "#4C7CFF" : "#1553E8"} />
        <path d="M13 1 25 5v11c0 7-5 11.5-12 13z" fill={dark ? "#8FA1D6" : "#16224F"} />
        <path
          d="M7 15.5l4.5 4.5L22 6.5"
          stroke={dark ? "#0B1130" : "#fff"}
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className={styles.word}>
        <b>Veri</b>
        <span>dok</span>
      </span>
      {suffix && <small className={styles.suffix}>{suffix}</small>}
    </Link>
  );
}
