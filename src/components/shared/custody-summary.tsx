import { Check, TriangleAlert } from "lucide-react";
import { Ring } from "@/components/charts";
import { shortHash } from "@/lib/format";
import type { CaseFile, IntegrityCheck } from "@/types/domain";
import styles from "./custody-summary.module.css";

interface CustodySummaryProps {
  files: CaseFile[];
  /** How many of the most recent files to list. */
  recent?: number;
  /** Line under the count, e.g. "arquivos com hash idêntico ao do recebimento". */
  caption: string;
  /** Last known integrity checks; when given they decide each file's state (the admin's single source of truth). */
  checks?: Record<string, IntegrityCheck>;
}

/** Integrity ring for a set of files plus the most recent ones as page thumbnails with their hash. */
export function CustodySummary({ files, recent = 4, caption, checks }: CustodySummaryProps) {
  const isIntact = (f: CaseFile) => (checks?.[f.id] ? checks[f.id].ok : f.sha256 === f.currentHash);
  const intact = files.filter(isIntact).length;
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
            {isIntact(f) ? (
              <span className={styles.ok}>
                <Check size={12} className="inline-icon" aria-hidden="true" /> íntegro
              </span>
            ) : (
              <span className={styles.bad}>
                <TriangleAlert size={12} className="inline-icon" aria-hidden="true" /> divergente
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
