import { Ring } from "@/components/charts";
import { shortHash } from "@/lib/format";
import type { CaseFile } from "@/types/domain";
import styles from "./custody-summary.module.css";

interface CustodySummaryProps {
  files: CaseFile[];
  /** How many of the most recent files to list. */
  recent?: number;
  /** Line under the count, e.g. "arquivos com hash idêntico ao do recebimento". */
  caption: string;
}

/** Integrity ring for a set of files plus the most recent ones as page thumbnails with their hash. */
export function CustodySummary({ files, recent = 4, caption }: CustodySummaryProps) {
  const intact = files.filter((f) => f.sha256 === f.currentHash).length;
  const latest = files
    .slice()
    .sort((a, b) => b.receivedAt.localeCompare(a.receivedAt))
    .slice(0, recent);

  return (
    <div>
      <div className={styles.integrity}>
        <Ring value={intact} max={files.length} tone={intact === files.length ? "green" : "amber"} />
        <div>
          <strong className={styles.count}>
            {intact} / {files.length}
          </strong>
          <span className={styles.caption}>{caption}</span>
        </div>
      </div>
      <ul className={styles.files}>
        {latest.map((f) => (
          <li key={f.id}>
            <span className={styles.thumb} aria-hidden="true" />
            <span className={styles.text}>
              <span className={styles.name}>{f.name}</span>
              <span className={styles.meta}>
                {f.caseId} · {shortHash(f.sha256)}
              </span>
            </span>
            {f.sha256 === f.currentHash ? (
              <span className={styles.ok}>✓ íntegro</span>
            ) : (
              <span className={styles.bad}>⚠ divergente</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
