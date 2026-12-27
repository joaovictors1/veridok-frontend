"use client";

import { Menu } from "lucide-react";
import type { ReactNode } from "react";
import { CommandPalette } from "@/components/command/command-palette";
import { PageTransition } from "@/components/motion";
import type { CommandItem } from "@/lib/command-search";
import styles from "./shell.module.css";
import { ShellSidebar } from "./shell-sidebar";
import type { ShellNavGroup } from "./shell-sidebar";
import { ThemeToggle } from "./theme-toggle";
import { useMobileMenu } from "./use-mobile-menu";
import { useSidebarCollapse } from "./use-sidebar-collapse";

export type { ShellNavGroup, ShellNavItem } from "./shell-sidebar";

interface PanelShellProps {
  area: "client" | "admin";
  /** Shown above everything, while the area runs on demonstration data. */
  notice?: string;
  brand: { href: string; suffix?: string };
  navLabel: string;
  groups: ShellNavGroup[];
  commands: CommandItem[];
  sideFooter: ReactNode;
  topbar: ReactNode;
  /** Extra class for the page wrapper (e.g. a wider max-width). */
  wrapClassName?: string;
  /** Tabs of the current section, kept outside the page transition so they stay put between tabs. */
  subnav?: ReactNode;
  children: ReactNode;
}

/** The chrome shared by the client area and the admin panel: notice, sidebar, top bar and animated page. */
export function PanelShell({
  area,
  notice,
  brand,
  navLabel,
  groups,
  commands,
  sideFooter,
  topbar,
  wrapClassName,
  subnav,
  children,
}: PanelShellProps) {
  const { open, setOpen, button, closeButton, content } = useMobileMenu();
  const { collapsed, toggle } = useSidebarCollapse();

  return (
    <div className={styles.page}>
      {notice && <div className={styles.notice}>{notice}</div>}

      <div className={styles.shell} data-collapsed={collapsed}>
        {open && <div className={styles.scrim} onClick={() => setOpen(false)} aria-hidden="true" />}

        <ShellSidebar
          area={area}
          brand={brand}
          navLabel={navLabel}
          groups={groups}
          footer={sideFooter}
          collapsed={collapsed}
          onToggleCollapse={toggle}
          onCloseMenu={() => setOpen(false)}
          menuOpen={open}
          closeButton={closeButton}
        />

        <div ref={content} className={styles.content}>
          <header className={styles.topbar}>
            <button
              ref={button}
              type="button"
              className={styles.menuButton}
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls={`${area}-sidebar`}
            >
              <Menu size={18} aria-hidden="true" />
              <span className={styles.menuLabel}>Menu</span>
            </button>
            <div className={styles.topRight}>
              <CommandPalette items={commands} />
              <ThemeToggle />
              {topbar}
            </div>
          </header>

          <main id="main-content" className={styles.main}>
            {subnav && <div className={`${styles.wrap} ${wrapClassName ?? ""}`}>{subnav}</div>}
            <PageTransition className={`${styles.wrap} ${wrapClassName ?? ""}`}>{children}</PageTransition>
          </main>
        </div>
      </div>
    </div>
  );
}
