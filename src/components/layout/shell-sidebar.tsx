"use client";

import { PanelLeftClose, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import type { ReactNode, RefObject, SyntheticEvent } from "react";
import { useSafeReducedMotion } from "@/components/motion";
import { SPRING } from "@/components/motion/tokens";
import { Logo } from "@/components/ui";
import styles from "./shell.module.css";

export interface ShellNavItem {
  key: string;
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  badge?: { count: number; label: string; tone: "blue" | "alert" };
}

export interface ShellNavGroup {
  title: string | null;
  items: ShellNavItem[];
}

interface ShellSidebarProps {
  area: "client" | "admin";
  brand: { href: string; suffix?: string };
  navLabel: string;
  groups: ShellNavGroup[];
  footer: ReactNode;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onCloseMenu: () => void;
  menuOpen: boolean;
  closeButton: RefObject<HTMLButtonElement | null>;
}

/** Parks the collapsed-state tooltip beside the item (CSS variables, no React state). */
function placeTip(e: SyntheticEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--tip-x", `${r.right + 8}px`);
  e.currentTarget.style.setProperty("--tip-y", `${r.top + r.height / 2}px`);
}

/** The panels' navy sidebar: a drawer on small screens, an always-visible (collapsible) column on desktop. */
export function ShellSidebar({
  area,
  brand,
  navLabel,
  groups,
  footer,
  collapsed,
  onToggleCollapse,
  onCloseMenu,
  menuOpen,
  closeButton,
}: ShellSidebarProps) {
  const reduce = useSafeReducedMotion();

  return (
    <aside
      id={`${area}-sidebar`}
      className={`${styles.sidebar} ${menuOpen ? styles.open : ""}`}
      data-collapsed={collapsed}
    >
      <div className={styles.brand}>
        <Logo href={brand.href} variant="dark" suffix={brand.suffix} />
        {/* at the top, beside the logo: always in view and away from the page links */}
        <button
          type="button"
          className={styles.collapse}
          onClick={onToggleCollapse}
          aria-expanded={!collapsed}
          aria-controls={`${area}-sidebar`}
          aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
          data-tooltip={collapsed ? "Expandir menu" : "Recolher menu"}
          onPointerEnter={placeTip}
          onFocus={placeTip}
        >
          <PanelLeftClose size={17} strokeWidth={1.6} aria-hidden="true" />
        </button>
        <button ref={closeButton} type="button" className={styles.close} onClick={onCloseMenu} aria-label="Fechar menu">
          <X size={18} />
        </button>
      </div>

      <nav aria-label={navLabel} className={styles.nav}>
        {groups.map((group) => (
          <div key={group.title ?? "main"} className={styles.group}>
            {group.title && <p className={styles.groupTitle}>{group.title}</p>}
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={`${styles.link} ${item.active ? styles.active : ""}`}
                  aria-current={item.active ? "page" : undefined}
                  data-tooltip={item.label}
                  onPointerEnter={placeTip}
                  onFocus={placeTip}
                  onClick={onCloseMenu}
                >
                  {item.active && (
                    <motion.span
                      className={styles.activeBg}
                      layoutId={reduce ? undefined : `${area}-nav-active`}
                      transition={SPRING}
                    />
                  )}
                  <Icon size={17} strokeWidth={1.6} aria-hidden="true" />
                  <span className={styles.label}>{item.label}</span>
                  {item.badge && item.badge.count > 0 && (
                    <span
                      className={`${styles.badge} ${item.badge.tone === "alert" ? styles.badgeAlert : ""}`}
                      aria-label={`${item.badge.count} ${item.badge.label}`}
                    >
                      {item.badge.count}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className={styles.sideFoot}>{footer}</div>
    </aside>
  );
}
