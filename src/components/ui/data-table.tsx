import type { ReactNode } from "react";
import { EmptyIllustration } from "./empty-illustration";
import styles from "./data-table.module.css";

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  /** Allow text to wrap instead of forcing a single line. */
  wrap?: boolean;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  empty?: string;
  caption?: string;
  rowAttributes?: (row: T) => Record<string, string>;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  empty = "Nenhum resultado para os filtros atuais.",
  caption,
  rowAttributes,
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
          {rows.length === 0 ? (
            <tr>
              <td className={styles.empty} colSpan={columns.length}>
                <EmptyIllustration size="sm" />
                {empty}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={rowKey(row)} {...rowAttributes?.(row)}>
                {columns.map((c, i) => (
                  <td key={c.header || i} className={c.wrap ? styles.wrap : undefined}>
                    {c.cell(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export function TableFooter({ children }: { children: ReactNode }) {
  return <div className={styles.footer}>{children}</div>;
}
