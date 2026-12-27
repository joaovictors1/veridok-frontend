import { Check, FileText, ImageIcon } from "lucide-react";
import { HashInk } from "@/components/shared/hash-ink";
import { FILE_TYPE_LABELS } from "@/lib/constants";
import { formatBytes, formatMoment } from "@/lib/format";
import { fileUrl } from "../api/client-api";
import type { ReceivedFile } from "../api/types";
import styles from "./received-files.module.css";

/** The files of a case with the fingerprint registered for each. The download is the original, byte for byte. */
export function ReceivedFiles({ caseId, files }: { caseId: string; files: ReceivedFile[] }) {
  return (
    <ul className={styles.list}>
      {files.map((file) => {
        const Icon = file.contentType.startsWith("image/") ? ImageIcon : FileText;
        return (
          <li key={file.id} className={styles.file}>
            <Icon size={18} aria-hidden="true" className={styles.icon} />
            <div className={styles.text}>
              <strong>{file.name}</strong>
              <span className={styles.meta}>
                {FILE_TYPE_LABELS[file.type]} · {formatBytes(file.sizeBytes)} · recebido em{" "}
                {formatMoment(file.receivedAt, true)}
              </span>
              <span className={styles.hash}>
                <Check size={13} aria-hidden="true" /> SHA-256 <HashInk value={file.sha256} group={8} />
              </span>
            </div>
            <a href={fileUrl(caseId, file.id)} download className={styles.download} aria-label={`Baixar ${file.name}`}>
              Baixar
            </a>
          </li>
        );
      })}
    </ul>
  );
}
