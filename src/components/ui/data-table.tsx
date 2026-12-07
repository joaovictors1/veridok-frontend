"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { DUR } from "@/components/motion/tokens";
import { Button } from "./button";
import { EmptyIllustration } from "./empty-illustration";
import styles from "./data-table.module.css";

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  /** Allow text to wrap instead of forcing a single line. */
  wrap?: boolean;
  /** With `wrap`: the narrowest the column may get (default 14rem), for tables that must fit beside the sidebar. */
  minWidth?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  empty?: string;
  caption?: string;
  rowAttributes?: (row: T) => Record<string, string>;
  /** When filters hide every row: the empty state offers to clear them. */
  onClearFilters?: () => void;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  empty = "Nenhum resultado para os filtros atuais.",
  caption,
  rowAttributes,
  onClearFilters,
}: DataTableProps<T>) {
  return (
    <div className={styles.scroll} tabIndex={0} role="region" aria-label={caption ?? "Tabela"}>
      <table className={styles.table}>
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr>
            {columns.map((c, i) => (
              <th key={c.header || i} scope="col">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <AnimatePresence initial={false}>
            {rows.length === 0 ? (
              <motion.tr
                key="__empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: DUR.fast }}
              >
                <td className={styles.empty} colSpan={columns.length}>
                  <EmptyIllustration size="sm" />
                  {empty}
                  {onClearFilters && (
                    <span className={styles.emptyAction}>
                      <Button size="sm" variant="outline" onClick={onClearFilters}>
                        Limpar filtros
                      </Button>
                    </span>
                  )}
                </td>
              </motion.tr>
            ) : (
              rows.map((row) => (
                <motion.tr
                  key={rowKey(row)}
                  layout="position"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: DUR.fast }}
                  {...rowAttributes?.(row)}
                >
                  {columns.map((c, i) => (
                    <td
                      key={c.header || i}
                      data-label={c.header}
                      className={c.wrap ? styles.wrap : undefined}
                      style={c.wrap && c.minWidth ? { minWidth: c.minWidth } : undefined}
                    >
                      {c.cell(row)}
                    </td>
                  ))}
                </motion.tr>
              ))
            )}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  );
}

export function TableFooter({ children }: { children: ReactNode }) {
  return <div className={styles.footer}>{children}</div>;
}

/**
 * Two related facts in one cell (name over e-mail, value over method), so a table fits beside the sidebar
 * instead of scrolling sideways. `sub` is quieter and may wrap.
 */
export function CellStack({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <span className={styles.stack}>
      <span>{children}</span>
      {sub != null && sub !== false && <span className={styles.sub}>{sub}</span>}
    </span>
  );
}
