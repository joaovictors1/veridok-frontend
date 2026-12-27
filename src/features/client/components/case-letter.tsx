"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { HashInk } from "@/components/shared/hash-ink";
import { Button, StatusPill } from "@/components/ui";
import type { Stage } from "@/lib/case-flow";
import { STAGE_LABELS, STAGE_TONE } from "@/lib/case-flow";
import { formatCurrency, formatDate, formatMoment, pluralize } from "@/lib/format";
import type { ClientCase, ClientCaseDetail } from "../api/types";
import { CaseTrack } from "./case-track";
import { PayButton } from "./pay-button";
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
export function pickLetterCase(cases: ClientCase[]): ClientCase | undefined {
  const sorted = cases.slice().sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  return (
    sorted.find((c) => ["insufficient", "awaitingPayment"].includes(c.stage)) ??
    sorted.find((c) => c.status !== "delivered") ??
    sorted[0]
  );
}

interface CaseLetterProps {
  record: ClientCaseDetail;
  /** First line above the sentence, e.g. "Olá, Marcos · caso VD-1046 · Contraexame". */
  greeting: React.ReactNode;
  onSupplement: (record: ClientCase) => void;
  /** On the case's own page: where the report downloads from. There is no "see the case" link there. */
  reportUrl?: string;
  /** The case's own page. */
  ownPage?: boolean;
}

/**
 * The client's dashboard opens as a short letter about their case: where it stands, the case's pen-stroke
 * line, and, only when it is their move, the one blue button.
 */
export function CaseLetter({ record, greeting, onSupplement, reportUrl, ownPage = false }: CaseLetterProps) {
  const { stage, report } = record;
  const [lead, emphasis] = SENTENCE[stage];
  const payment = record.payments.find((p) => p.status === "pending" || p.status === "overdue");
  const sent = record.files.filter((f) => f.type !== "report").length;
  const reportFile = record.files.find((f) => f.id === report?.fileId);
  const letterRef = useFirstDelivery(record.id, stage === "delivered");

  let next: React.ReactNode;
  if (stage === "insufficient") {
    next = (
      <div className={`${styles.next} ${styles.yourMove}`}>
        <p>
          Envie o complemento pedido pelo perito.
          {record.clientNote && <small>{record.clientNote}</small>}
        </p>
        <Button onClick={() => onSupplement(record)}>Enviar complemento</Button>
      </div>
    );
  } else if (stage === "awaitingPayment" && payment) {
    next = (
      <div className={`${styles.next} ${styles.yourMove}`}>
        <p>
          O valor é {formatCurrency(payment.amount)}, com vencimento em {formatDate(payment.dueOn)}.
          <small>Assim que o pagamento cair, designamos o perito. Nada mais a enviar.</small>
        </p>
        <PayButton caseId={record.id} />
      </div>
    );
  } else if (stage === "delivered" && report) {
    next = (
      <div className={styles.next}>
        <p>
          Laudo {report.code}, emitido em {formatMoment(report.issuedAt)}.
          <small>O PDF tem código de integridade: qualquer alteração aparece na verificação.</small>
          {reportFile && (
            <span className={styles.code}>
              <span className={styles.codeLabel}>SHA-256</span>
              <HashInk value={reportFile.sha256} delay={900} group={8} />
            </span>
          )}
        </p>
        {reportUrl ? (
          <Button variant="outline" href={reportUrl} external>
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
        {!ownPage && (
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
            Equipe Veridok, {formatMoment(new Date().toISOString())} ·{" "}
            <StatusPill label={STAGE_LABELS[stage].client} tone={STAGE_TONE[stage]} />
          </p>
        </div>
        <Seal files={sent} />
      </div>

      <div className={styles.track}>
        <CaseTrack record={{ id: record.code, status: record.status }} size="lg" share={false} />
      </div>

      {next}
    </section>
  );
}

/** Integrity seal: the files that arrived identical to what the client sent. The API refuses any other. */
function Seal({ files }: { files: number }) {
  return (
    <Link
      href="/client/cases"
      className={styles.seal}
      aria-label={`${files} ${pluralize(files, "arquivo recebido idêntico", "arquivos recebidos idênticos")} ao que você enviou`}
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
            {"RECEBIDOS ÍNTEGROS · SHA-256 REGISTRADO · CUSTÓDIA · "}
          </textPath>
        </text>
      </svg>
      <span className={styles.sealCenter} aria-hidden="true">
        <b>{files}</b>
        <span>{pluralize(files, "idêntico ao envio", "idênticos ao envio")}</span>
      </span>
    </Link>
  );
}
