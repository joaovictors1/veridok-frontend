"use client";

import Link from "next/link";
import { ViewTransition } from "react";
import { Alert, Button, StatusPill, useToast } from "@/components/ui";
import { CLIENT_CASE_STATUS } from "@/lib/constants";
import { caseDetail, caseTitle } from "@/lib/client-case";
import { formatDate } from "@/lib/format";
import { NAV_FORWARD, caseTitleName } from "@/lib/view-transitions";
import type { CaseRecord } from "@/types/domain";
import { useDemoStore } from "@/store/use-demo-store";
import { CaseTrack } from "./case-track";
import styles from "./case-card.module.css";

interface CaseCardProps {
  record: CaseRecord;
  /** In lists, shows a "Ver detalhes" action and links the title. */
  inList?: boolean;
  onSupplement: (caseId: string) => void;
  /** "lg" draws a taller pen-stroke track (case detail page). */
  trackSize?: "md" | "lg";
  /** Hide the inline "Baixar laudo" button when the page already shows one. */
  showReportAction?: boolean;
  /** Let the title travel to the detail page header (set false where the page header already owns the name). */
  shareTitle?: boolean;
}

export function CaseCard({
  record,
  inList = false,
  onSupplement,
  trackSize = "md",
  showReportAction = true,
  shareTitle = true,
}: CaseCardProps) {
  const store = useDemoStore();
  const toast = useToast();
  const report = store.reportOfCase(record.id);
  const dateText =
    record.status === "delivered"
      ? `entregue em ${formatDate(record.deliveredAt)}`
      : `enviado em ${formatDate(record.sentAt)}`;

  const title = shareTitle ? (
    <ViewTransition name={caseTitleName(record.id)} share="morph" default="none">
      <span className={styles.title}>{caseTitle(record)}</span>
    </ViewTransition>
  ) : (
    caseTitle(record)
  );

  return (
    <article className={styles.card}>
      <div className={styles.head}>
        <div>
          <h3>
            {inList ? (
              <Link href={`/client/cases/${record.id}`} transitionTypes={[NAV_FORWARD]}>
                <span className={styles.id}>{record.id}</span>
                {title}
              </Link>
            ) : (
              <>
                <span className={styles.id}>{record.id}</span>
                {title}
              </>
            )}
          </h3>
          <span className={styles.meta}>
            {caseDetail(record)} · {dateText}
          </span>
        </div>
        <StatusPill status={CLIENT_CASE_STATUS[record.status]} />
      </div>

      <CaseTrack record={record} size={trackSize} />

      {record.clientNote && <Alert tone="red">{record.clientNote}</Alert>}

      <div className={styles.actions}>
        {record.status === "insufficient" && (
          <Button size="sm" onClick={() => onSupplement(record.id)}>
            Enviar documento complementar
          </Button>
        )}
        {report && showReportAction && (
          <Button size="sm" onClick={() => toast("Arquivo de exemplo — o protótipo não inclui o PDF.", "warning")}>
            Baixar laudo (PDF)
          </Button>
        )}
        {inList && (
          <Button size="sm" variant="outline" href={`/client/cases/${record.id}`} transitionTypes={[NAV_FORWARD]}>
            Ver detalhes
          </Button>
        )}
      </div>
    </article>
  );
}
