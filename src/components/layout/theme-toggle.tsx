"use client";

import { Moon, Sun } from "lucide-react";
import styles from "./shell.module.css";
import { usePanelTheme } from "./use-theme";

/** Switches the panels between light and dark; the choice is remembered on this browser. */
export function ThemeToggle() {
  const { theme, toggle } = usePanelTheme();
  const dark = theme === "dark";
  return (
    <button
      type="button"
      className={styles.themeToggle}
      onClick={toggle}
      aria-pressed={dark}
      aria-label="Modo escuro"
      title={dark ? "Voltar ao modo claro" : "Ativar o modo escuro"}
    >
      <span className={styles.themeIcon} data-on={!dark}>
        <Sun size={16} aria-hidden="true" />
      </span>
      <span className={styles.themeIcon} data-on={dark}>
        <Moon size={16} aria-hidden="true" />
      </span>
    </button>
  );
}
