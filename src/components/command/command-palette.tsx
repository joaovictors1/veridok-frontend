"use client";

import { CornerDownLeft, Search, Zap } from "lucide-react";
import { motion, useIsPresent } from "motion/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { DUR, EASE, SPRING } from "@/components/motion/tokens";
import { DialogPresence } from "@/components/ui/dialog-presence";
import { useToast } from "@/components/ui/toast";
import { searchCommands } from "@/lib/command-search";
import type { CommandItem } from "@/lib/command-search";
import { NAV_FORWARD } from "@/lib/view-transitions";
import styles from "./command-palette.module.css";

interface PaletteProps {
  items: CommandItem[];
  onClose: () => void;
  onSelect: (item: CommandItem) => void;
  /** An action ran: its message goes to a toast and the palette closes. */
  onDone: (message: string) => void;
}

function Palette({ items, onClose, onSelect, onDone }: PaletteProps) {
  const baseId = useId();
  const listId = `${baseId}-list`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  // An action waiting for Enter (confirm) or Esc (back to the list), and its error if it failed.
  const [pending, setPending] = useState<CommandItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  // While the exit animation plays the palette is inert: no keys, no clicks.
  const isPresent = useIsPresent();

  const results = searchCommands(query, items);
  const activeItem = results[active];
  const optionId = (index: number) => `${baseId}-option-${index}`;

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    document.getElementById(`${baseId}-option-${active}`)?.scrollIntoView?.({ block: "nearest" });
  }, [active, baseId]);

  function choose(item: CommandItem) {
    if (item.run) {
      setPending(item);
      setError(null);
    } else onSelect(item);
  }

  function runPending() {
    if (!pending?.run) return;
    try {
      onDone(pending.run());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível concluir a ação");
    }
  }

  function onKeyDown(e: KeyboardEvent) {
    if (!isPresent) return;
    if (pending) {
      if (e.key === "Escape") {
        e.preventDefault();
        setPending(null);
        setError(null);
        inputRef.current?.focus();
      } else if (e.key === "Enter") {
        e.preventDefault();
        runPending();
      } else if (e.key === "Tab") {
        e.preventDefault();
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (results.length === 0) return;
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((active + step + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeItem) choose(activeItem);
    } else if (e.key === "Tab") {
      e.preventDefault(); // the input is the only stop inside the dialog
    }
  }

  if (typeof document === "undefined") return null;
  return createPortal(
    <motion.div
      className={styles.backdrop}
      style={isPresent ? undefined : { pointerEvents: "none" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: DUR.fast, ease: EASE } }}
      transition={{ duration: DUR.base, ease: EASE }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-label="Busca rápida"
        initial={{ opacity: 0, y: -12, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1, transition: SPRING }}
        exit={{ opacity: 0, y: -8, scale: 0.98, transition: { duration: DUR.fast, ease: EASE } }}
        onKeyDown={onKeyDown}
        // Clicks on padding or plain text must not drop the focus to <body> (keys would go dead).
        onMouseDown={(e) => {
          if (e.target !== inputRef.current) e.preventDefault();
        }}
      >
        <div className={styles.field}>
          <Search size={18} aria-hidden="true" />
          <input
            ref={inputRef}
            className={styles.input}
            type="text"
            role="combobox"
            aria-label="Buscar páginas, casos, usuários e ações"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={activeItem ? optionId(active) : undefined}
            placeholder="Buscar ou fazer: páginas, casos, ações…"
            autoComplete="off"
            spellCheck={false}
            value={query}
            readOnly={!!pending}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
          />
          <kbd className={styles.esc}>Esc</kbd>
        </div>

        {pending ? (
          <div
            className={styles.confirm}
            role="alertdialog"
            aria-label="Confirmar ação"
            aria-describedby={`${baseId}-confirm`}
          >
            <p className={styles.confirmKicker}>Confirmar ação</p>
            <p id={`${baseId}-confirm`} className={styles.confirmText}>
              {pending.confirm ?? pending.label}
            </p>
            {error && (
              <p className={styles.confirmError} role="alert">
                {error}
              </p>
            )}
            <div className={styles.confirmBar}>
              <button type="button" className={styles.confirmBack} onClick={() => setPending(null)}>
                Voltar <kbd className={styles.esc}>Esc</kbd>
              </button>
              <button type="button" className={styles.confirmGo} onClick={runPending}>
                Confirmar <CornerDownLeft size={14} aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <>
            <ul id={listId} role="listbox" aria-label="Resultados" className={styles.list}>
              {results.map((item, index) => (
                <li
                  key={item.id}
                  id={optionId(index)}
                  role="option"
                  aria-selected={index === active}
                  className={styles.option}
                  data-active={index === active}
                  onMouseMove={() => index !== active && setActive(index)}
                  onMouseDown={(e) => e.preventDefault()} // keep the focus in the input
                  onClick={() => isPresent && choose(item)}
                >
                  {item.run && <Zap size={14} className={styles.actionIcon} aria-hidden="true" />}
                  <span className={styles.label}>{item.label}</span>
                  {item.hint && <span className={styles.hint}>{item.hint}</span>}
                  <span className={styles.group}>{item.group}</span>
                </li>
              ))}
            </ul>
            {results.length === 0 && (
              <p className={styles.empty} role="status">
                Nenhum resultado
              </p>
            )}
          </>
        )}
      </motion.div>
    </motion.div>,
    document.body,
  );
}

/** "Buscar" button plus the Ctrl+K / ⌘K dialog. Owns its open state and the global shortcut. */
export function CommandPalette({ items }: { items: CommandItem[] }) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const previous = useRef<HTMLElement | null>(null);

  const openPalette = useCallback(() => {
    previous.current = document.activeElement as HTMLElement | null;
    setOpen(true);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    previous.current?.focus();
  }, []);

  useEffect(() => {
    function onKeyDown(e: globalThis.KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (!open) openPalette();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, openPalette]);

  function select(item: CommandItem) {
    router.push(item.href, { transitionTypes: [NAV_FORWARD] });
    close();
  }

  return (
    <>
      <button type="button" className={styles.trigger} onClick={openPalette} aria-haspopup="dialog">
        <Search size={16} aria-hidden="true" />
        <span className={styles.triggerLabel}>Buscar</span>
        <kbd className={styles.shortcut} aria-hidden="true">
          Ctrl K
        </kbd>
      </button>
      <DialogPresence>
        {open && (
          <Palette
            key="palette"
            items={items}
            onClose={close}
            onSelect={select}
            onDone={(message) => {
              close();
              toast(message);
            }}
          />
        )}
      </DialogPresence>
    </>
  );
}
