"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { TODAY } from "@/lib/format";
import styles from "./notification-bell.module.css";

export interface BellItem {
  id: string;
  at: string;
  title: string;
  detail: string;
  href: string;
}

const KEY = "veridok-seen";
/** First visit of the demo: treat everything since the evening before yesterday as new. */
const FIRST_SEEN = "2026-11-11T18:00:00";
const listeners = new Set<() => void>();

function readSeen(): string {
  try {
    return localStorage.getItem(KEY) ?? FIRST_SEEN;
  } catch {
    return FIRST_SEEN;
  }
}
function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}
function markSeen(at: string) {
  try {
    localStorage.setItem(KEY, at);
  } catch {
    /* private mode: the count resets on the next load */
  }
  listeners.forEach((l) => l());
}

function when(at: string): string {
  const [date, time] = at.split("T");
  const hm = time?.slice(0, 5) ?? "";
  if (date === TODAY) return `hoje, ${hm}`;
  const [, m, d] = date.split("-");
  return `${d}/${m}, ${hm}`;
}

/**
 * The top bar's bell: what changed since the visitor last looked. Opening it lists the changes (new ones
 * marked); closing it marks them seen. A plain popover, not a modal: the page stays usable behind it.
 */
export function NotificationBell({ items }: { items: BellItem[] }) {
  const seen = useSyncExternalStore(subscribe, readSeen, () => FIRST_SEEN);
  const [open, setOpen] = useState(false);
  const [seenWhenOpened, setSeenWhenOpened] = useState(seen);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const unread = items.filter((i) => i.at > seen).length;
  const latest = items[0]?.at;

  function close(returnFocus = true) {
    setOpen(false);
    if (latest && latest > seen) markSeen(latest);
    if (returnFocus) button.current?.focus();
  }

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !e.defaultPrevented) {
        e.preventDefault();
        close();
      }
    }
    function onPointer(e: PointerEvent) {
      if (!root.current?.contains(e.target as Node)) close(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  });

  return (
    <div ref={root} className={styles.root}>
      <button
        ref={button}
        type="button"
        className={styles.bell}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={unread ? `Novidades: ${unread} não vistas` : "Novidades"}
        onClick={() => {
          if (open) close();
          else {
            setSeenWhenOpened(seen);
            setOpen(true);
          }
        }}
      >
        <Bell size={17} strokeWidth={1.7} aria-hidden="true" />
        {unread > 0 && (
          <span className={styles.count} aria-hidden="true">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div id={panelId} className={styles.panel} role="region" aria-label="Novidades">
          <p className={styles.head}>
            Novidades
            <span>{unread ? `${unread} desde a última visita` : "Nada novo desde a última visita"}</span>
          </p>
          {items.length === 0 ? (
            <p className={styles.empty}>Nenhuma movimentação recente.</p>
          ) : (
            <ul className={styles.list}>
              {items.map((item) => {
                const fresh = item.at > seenWhenOpened;
                return (
                  <li key={item.id}>
                    <Link href={item.href} className={styles.item} onClick={() => close(false)} data-fresh={fresh}>
                      <span className={styles.dot} aria-hidden="true" />
                      <span className={styles.text}>
                        <span className={styles.title}>
                          {item.title}
                          {fresh && <span className="sr-only"> (novo)</span>}
                        </span>
                        <span className={styles.detail}>{item.detail}</span>
                      </span>
                      <time className={styles.time} dateTime={item.at}>
                        {when(item.at)}
                      </time>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
