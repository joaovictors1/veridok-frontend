import { HashInk } from "@/components/shared/hash-ink";
import { formatMoment } from "@/lib/format";
import type { ReceivedFile } from "../api/types";
import styles from "./supplement-receipt.module.css";

/** What the client keeps after sending a supplement: the file, the time and its fingerprint, sealed. */
export function SupplementReceipt({ caseCode, file }: { caseCode: string; file: ReceivedFile }) {
  const received = formatMoment(file.receivedAt, true);
  return (
    <div className={styles.receipt}>
      <div className={styles.head}>
        <svg className={styles.seal} viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="21" pathLength={1} className={styles.ring} />
          <circle cx="24" cy="24" r="15.5" className={styles.inner} />
          <path d="M16.5 24.5l5 5 10-11" pathLength={1} className={styles.check} />
        </svg>
        <p className={styles.title}>
          Recebido e lacrado às <span className="mono">{received.slice(11, 16)}</span>.
        </p>
      </div>
      <dl className={styles.facts}>
        <dt>Arquivo</dt>
        <dd>{file.name}</dd>
        <dt>Caso</dt>
        <dd className="mono">{caseCode}</dd>
        <dt>Recebido em</dt>
        <dd className="mono">{received}</dd>
        <dt>SHA-256</dt>
        <dd>
          <HashInk value={file.sha256} play delay={450} />
        </dd>
      </dl>
      <p className={styles.note}>
        O hash é a impressão digital do arquivo: se um único byte mudar, ele muda também. O que você já tinha enviado
        continua preservado, e o caso volta para a triagem.
      </p>
    </div>
  );
}
