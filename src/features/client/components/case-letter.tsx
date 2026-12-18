"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { HashInk } from "@/components/shared/hash-ink";
import { Button, StatusPill } from "@/components/ui";
import type { Stage } from "@/lib/case-flow";
import { STAGE_LABELS, STAGE_TONE, stageOfCase } from "@/lib/case-flow";
import { formatCurrency, formatDate, TODAY } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import type { CaseFile, CaseRecord } from "@/types/domain";
import { CaseTrack } from "./case-track";
import styles from "./case-letter.module.css";

/** The situation in one sentence, in the client's words; the last words carry the emphasis. */
const SENTENCE: Record<Stage, [string, string]> = {
  triage: ["Estamos conferindo o material que você", "enviou."],
  awaitingPayment: ["Seu caso foi aceito. Falta só o", "pagamento."],
  insufficient: ["Faltam documentos para o perito", "começar."],
  paid: ["Pagamento confirmado. O perito será designado", "em breve."],
  examination: ["O perito está examinando seus", "documentos."],
  delivered: ["Seu laudo está", "pronto."],
};

const STAMPED = "veridok-stamped";

/**
 * Once per delivered case, the first time this browser shows it, the letter is marked before paint: the seal is
 * pressed and the report's fingerprint written in. Every later visit shows the finished letter at once.
 */
function useFirstDelivery(caseId: string, delivered: boolean) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const letter = ref.current;
    if (!delivered || !letter) return;
    try {
      const seen: string[] = JSON.parse(localStorage.getItem(STAMPED) ?? "[]");
      if (seen.includes(caseId)) return;
      localStorage.setItem(STAMPED, JSON.stringify([...seen, caseId]));
      letter.dataset.stamp = "";
      letter.dataset.inkPlay = "";
    } catch {
      // storage blocked: no ceremony, the letter is complete either way
    }
  }, [caseId, delivered]);
  return ref;
}

/** Picks the case the client should look at: the one waiting on them, else the most recent open one. */
export function pickLetterCase(cases: CaseRecord[], stageOf: (c: CaseRecord) => Stage): CaseRecord | undefined {
  const sorted = cases.slice().sort((a, b) => b.sentAt.localeCompare(a.sentAt));
  return (
    sorted.find((c) => ["insufficient", "awaitingPayment"].includes(stageOf(c))) ??
    sorted.find((c) => c.status !== "delivered") ??
    sorted[0]
  );
}

interface CaseLetterProps {
  record: CaseRecord;
  /** First line above the sentence, e.g. "Olá, Marcos · caso VD-1046 · Contraexame". */
  greeting: React.ReactNode;
  files: CaseFile[];
  onSupplement: (caseId: string) => void;
  /** On the case's own page: the report downloads here, and there is no "see the case" link. */
  onDownloadReport?: () => void;
}

/**
 * The client's dashboard opens as a short letter about their case: where it stands, the case's pen-stroke
 * line, and, only when it is their move, the one blue button.
 */
export function CaseLetter({ record, greeting, files, onSupplement, onDownloadReport }: CaseLetterProps) {
  const store = useDemoStore();
  const stage = stageOfCase(record, store.db.payments);
  const [lead, emphasis] = SENTENCE[stage];
  const payment = store.db.payments.find((p) => p.caseId === record.id && p.status !== "paid");
  const report = store.reportOfCase(record.id);
  const intact = files.filter((f) => f.sha256 === f.currentHash).length;
  const reportFile = report ? store.fileById(store.reportFileId(report)) : undefined;
  const letterRef = useFirstDelivery(record.id, stage === "delivered");

  let next: React.ReactNode;
  if (stage === "insufficient") {
    next = (
      <div className={`${styles.next} ${styles.yourMove}`}>
        <p>
          Envie o complemento pedido pelo perito.
          {record.clientNote && <small>{record.clientNote}</small>}
        </p>
        <Button onClick={() => onSupplement(record.id)}>Enviar complemento</Button>
      </div>
    );
  } else if (stage === "awaitingPayment" && payment) {
    next = (
      <div className={`${styles.next} ${styles.yourMove}`}>
        <p>
          Pague {formatCurrency(payment.amount)} pelo link enviado ao seu e-mail.
          <small>Assim que o pagamento cair, designamos o perito. Nada mais a enviar.</small>
        </p>
      </div>
    );
  } else if (stage === "delivered" && report) {
    next = (
      <div className={styles.next}>
        <p>
          Laudo {report.id}, emitido em {formatDate(report.issuedAt)}.
          <small>O PDF tem código de integridade: qualquer alteração aparece na verificação.</small>
          {reportFile && (
            <span className={styles.code}>
              <span className={styles.codeLabel}>SHA-256</span>
              <HashInk value={reportFile.sha256} delay={900} group={8} />
            </span>
          )}
        </p>
        {onDownloadReport ? (
          <Button variant="outline" onClick={onDownloadReport}>
            Baixar laudo (PDF)
          </Button>
        ) : (
          <Button variant="outline" href={`/client/cases/${record.id}`}>
            Ver o laudo
          </Button>
        )}
      </div>
    );
  } else {
    next = (
      <div className={styles.next}>
        <p className={styles.nothing}>Nada a fazer agora. Avisamos por e-mail quando o caso andar.</p>
        {!onDownloadReport && (
          <Link href={`/client/cases/${record.id}`} className={styles.link}>
            Ver o caso <ArrowRight size={14} aria-hidden="true" />
          </Link>
        )}
      </div>
    );
  }

  return (
    <section ref={letterRef} className={styles.letter} aria-labelledby="case-letter-title">
      <div className={styles.head}>
        <div className={styles.text}>
          <p className={styles.hello}>{greeting}</p>
          <h1 id="case-letter-title" className={styles.sentence}>
            {lead} <em>{emphasis}</em>
          </h1>
          <p className={styles.sign}>
            Equipe Veridok, {formatDate(TODAY)} ·{" "}
            <StatusPill label={STAGE_LABELS[stage].client} tone={STAGE_TONE[stage]} />
          </p>
        </div>
        <Seal intact={intact} total={files.length} />
      </div>

      <div className={styles.track}>
        <CaseTrack record={record} size="lg" share={false} />
      </div>

      {next}
    </section>
  );
}

/** Integrity seal: how many of the client's files are identical to what they sent. */
function Seal({ intact, total }: { intact: number; total: number }) {
  const ok = intact === total;
  const label = ok
    ? "ARQUIVOS ÍNTEGROS · SHA-256 VERIFICADO · CUSTÓDIA · "
    : "ARQUIVO EM VERIFICAÇÃO · CUSTÓDIA VERIDOK · ";
  return (
    <Link
      href="/client/cases"
      className={`${styles.seal} ${ok ? "" : styles.sealWarn}`}
      aria-label={`${intact} de ${total} arquivos idênticos ao que você enviou`}
    >
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <defs>
          <path id="seal-ring" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <circle cx="100" cy="100" r="96" className={styles.sealOuter} />
        <circle cx="100" cy="100" r="62" className={styles.sealInner} />
        <text className={styles.sealText}>
          {/* stretched to the ring's circumference (2π·78) so the words meet end to start */}
          <textPath href="#seal-ring" textLength={486} lengthAdjust="spacing">
            {label}
          </textPath>
        </text>
      </svg>
      <span className={styles.sealCenter} aria-hidden="true">
        <b>
          {intact}/{total}
        </b>
        <span>{ok ? "idênticos ao envio" : "em verificação"}</span>
      </span>
    </Link>
  );
}
