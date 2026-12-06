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
      {/* The brand shield: bright left half, deep right half, the check cut out and running past the edge. */}
      <svg className={styles.mark} width={(height * 26) / 30} height={height} viewBox="0 0 26 30" aria-hidden="true">
        <path
          d="M13 1.2 24.6 4.6v10.6c0 6.9-4.9 11.5-11.6 13.9C6.3 26.7 1.4 22.1 1.4 15.2V4.6z"
          fill={dark ? "#3d7bff" : "#1553E8"}
        />
        <path d="M13 1.2 24.6 4.6v10.6c0 6.9-4.9 11.5-11.6 13.9z" fill={dark ? "#1d3fae" : "#0e2a8a"} />
        <path
          className={styles.check}
          d="M7.2 14.6 12 19.2 25.4 5"
          stroke="#fff"
          strokeWidth="3.2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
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
