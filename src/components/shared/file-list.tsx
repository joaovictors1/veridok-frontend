import { Check, FileText, ImageIcon } from "lucide-react";
import { fileTypeLabel } from "@/lib/area-copy";
import type { AreaKey } from "@/lib/areas";
import { formatDate, shortHash } from "@/lib/format";
import type { CaseFile, IntegrityCheck } from "@/types/domain";
import { TextButton } from "@/components/ui";
import styles from "./file-list.module.css";

interface FileListProps {
  files: CaseFile[];
  /**
   * client: short hash + integrity seal.
   * admin: short hash + received date + verification result.
   * admin-detailed: full hash, copy/download actions and timestamp seal.
   */
  mode: "client" | "admin" | "admin-detailed";
  checks?: Record<string, IntegrityCheck>;
  verifying?: Record<string, boolean>;
  onDownload?: (fileId: string) => void;
  onCopyHash?: (hash: string) => void;
  /** Area of the case: names the file types (e.g. "Prontuário e exames"). */
  area?: AreaKey;
}

export function FileList({
  files,
  mode,
  checks = {},
  verifying = {},
  onDownload,
  onCopyHash,
  area = "documentos",
}: FileListProps) {
  const detailed = mode === "admin-detailed";
  const hashHeader = mode === "client" ? "Integridade" : "SHA-256 · recebimento";

  return (
    <div className={styles.wrapper} role="region" aria-label="Lista de arquivos" tabIndex={0}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Arquivo</th>
            <th scope="col">Tipo</th>
            <th scope="col">Tamanho</th>
            <th scope="col">{hashHeader}</th>
          </tr>
        </thead>
        <tbody>
          {files.map((file) => {
            const check = checks[file.id];
            return (
              <tr key={file.id}>
                <td>
                  <span className={styles.name}>
                    <span className={styles.fileIcon} aria-hidden="true">
                      {/\.(jpe?g|png|webp)$/i.test(file.name) ? <ImageIcon size={15} /> : <FileText size={15} />}
                    </span>
                    <strong>{file.name}</strong>
                  </span>
                  {detailed && file.type !== "report" && onDownload && (
                    <div>
                      <TextButton onClick={() => onDownload(file.id)}>Baixar original</TextButton>
                    </div>
                  )}
                </td>
                <td>{fileTypeLabel(file.type, area)}</td>
                <td>{file.size}</td>
                <td>
                  {detailed ? (
                    <>
                      <code className={styles.fullHash}>{file.sha256}</code>
                      <div className={styles.inline}>
                        <TextButton onClick={() => onCopyHash?.(file.sha256)}>Copiar hash</TextButton>
                        <span className={styles.seal}>
                          Carimbo do tempo · {formatDate(file.receivedAt, true)} (ilustrativo)
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      <span className={styles.hash} title={file.sha256}>
                        SHA-256 {shortHash(file.sha256)}
                      </span>
                      {mode === "client" ? (
                        <span className={styles.ok}>
                          <span className={styles.okBadge}>
                            <Check size={12} className="inline-icon" aria-hidden="true" /> Registrado
                          </span>{" "}
                          recebido em {formatDate(file.receivedAt, true)}
                        </span>
                      ) : (
                        <span className={styles.note}> · {formatDate(file.receivedAt, true)}</span>
                      )}
                    </>
                  )}
                  {mode !== "client" && (
                    // Always mounted, so the reading and its result are announced as they arrive.
                    <div aria-live="polite">
                      {verifying[file.id] && <div className={styles.calc}>Recalculando hash…</div>}
                      {!verifying[file.id] &&
                        check &&
                        (check.ok ? (
                          <div className={styles.ok}>
                            <Check size={12} className="inline-icon" aria-hidden="true" /> Íntegro · idêntico ao
                            recebido em {formatDate(file.receivedAt, true)}
                          </div>
                        ) : (
                          <>
                            <div className={styles.fail}>
                              ✕ Divergência: o hash atual não corresponde ao registrado no recebimento
                            </div>
                            <span className={styles.note}>Hash atual:</span>
                            <code className={styles.fullHash}>{check.currentHash}</code>
                          </>
                        ))}
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
