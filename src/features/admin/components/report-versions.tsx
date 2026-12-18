"use client";

import { Copy, Download } from "lucide-react";
import { useId } from "react";
import { StatusPill, TextButton } from "@/components/ui";
import { CONCLUSION_TONE, conclusionLabel } from "@/lib/area-copy";
import { areaOf } from "@/lib/areas";
import { formatDate, shortHash } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import type { ExpertReport } from "@/types/domain";
import styles from "./report-versions.module.css";

interface ReportVersionsProps {
  report: ExpertReport;
  onDownload: (fileId: string) => void;
  onCopyHash: (hash: string) => void;
}

/** Every version of a report, newest first: who issued it, when, why, what changed, and its own PDF and hash. */
export function ReportVersions({ report, onDownload, onCopyHash }: ReportVersionsProps) {
  const store = useDemoStore();
  const headingId = useId();
  const record = store.caseById(report.caseId)!;
  const area = areaOf(record.specialty);
  const versions = report.versions.slice().reverse();

  return (
    <section className={styles.panel} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.heading}>
        Versões do laudo
      </h2>
      <ol className={styles.list}>
        {versions.map((v) => {
          const file = store.fileById(v.fileId)!;
          const next = report.versions[v.number];
          return (
            <li key={v.number} className={`${styles.version} ${next ? styles.replaced : ""}`}>
              <div className={styles.top}>
                <h3 className={styles.title}>
                  {next
                    ? `Versão ${v.number} · Substituída em ${formatDate(next.issuedAt)}`
                    : `Versão ${v.number} · Vigente`}
                </h3>
                <StatusPill
                  label={conclusionLabel(v.conclusion, area, record.specialty)}
                  tone={CONCLUSION_TONE[v.conclusion]}
                />
              </div>
              <p className={styles.meta}>
                <span className="mono">{formatDate(v.issuedAt, true)}</span> · {v.issuedBy}
              </p>
              <div className={styles.file}>
                <span className={styles.fileName}>{file.name}</span>
                <span className="mono">SHA-256 {shortHash(file.sha256)}</span>
                <TextButton onClick={() => onCopyHash(file.sha256)} aria-label={`Copiar o hash da versão ${v.number}`}>
                  <Copy size={14} aria-hidden="true" /> Copiar hash
                </TextButton>
                <TextButton onClick={() => onDownload(v.fileId)} aria-label={`Baixar PDF da versão ${v.number}`}>
                  <Download size={14} aria-hidden="true" /> Baixar PDF
                </TextButton>
              </div>
              {v.justification && (
                <p className={styles.justification}>
                  <strong>Justificativa:</strong> {v.justification}
                </p>
              )}
              {v.changes && v.changes.length > 0 && (
                <ul className={styles.changes} aria-label={`Alterações da versão ${v.number}`}>
                  {v.changes.map((c) => (
                    <li key={c.field} className={styles.change}>
                      <span className={styles.changeLabel}>{c.label}</span>
                      <span className={styles.before}>
                        <span className={styles.tag}>Antes</span>
                        {c.before || "—"}
                      </span>
                      <span className={styles.after}>
                        <span className={styles.tag}>Depois</span>
                        {c.after || "—"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
