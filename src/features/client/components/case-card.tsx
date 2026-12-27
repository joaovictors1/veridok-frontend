"use client";

import Link from "next/link";
import { ViewTransition } from "react";
import { Alert, Button, StatusPill } from "@/components/ui";
import { CLIENT_CASE_STATUS } from "@/lib/constants";
import { caseDetail, caseTitle } from "@/lib/client-case";
import { formatMoment } from "@/lib/format";
import { NAV_FORWARD, caseTitleName } from "@/lib/view-transitions";
import type { ClientCase } from "../api/types";
import { CaseTrack } from "./case-track";
import styles from "./case-card.module.css";

interface CaseCardProps {
  record: ClientCase;
  onSupplement: (record: ClientCase) => void;
}

/** A case in the client's lists: where it stands and, when it waits on them, what to do. */
export function CaseCard({ record, onSupplement }: CaseCardProps) {
  const delivered = record.status === "delivered";
  const href = `/client/cases/${record.id}`;

  return (
    <article className={styles.card}>
      <div className={styles.head}>
        <div>
          <h3>
            <Link href={href} transitionTypes={[NAV_FORWARD]}>
              <span className={styles.id}>{record.code}</span>
              <ViewTransition name={caseTitleName(record.code)} share="morph" default="none">
                <span className={styles.title}>{caseTitle(record)}</span>
              </ViewTransition>
            </Link>
          </h3>
          <span className={styles.meta}>
            {caseDetail(record)} ·{" "}
            {delivered
              ? `entregue em ${formatMoment(record.stageSince)}`
              : `enviado em ${formatMoment(record.submittedAt)}`}
          </span>
        </div>
        <StatusPill status={CLIENT_CASE_STATUS[record.status]} />
      </div>

      <CaseTrack record={{ id: record.code, status: record.status }} />

      {record.clientNote && <Alert tone="red">{record.clientNote}</Alert>}

      <div className={styles.actions}>
        {record.status === "insufficient" && (
          <Button size="sm" onClick={() => onSupplement(record)}>
            Enviar documento complementar
          </Button>
        )}
        <Button size="sm" variant="outline" href={href} transitionTypes={[NAV_FORWARD]}>
          {delivered ? "Ver o laudo" : "Ver detalhes"}
        </Button>
      </div>
    </article>
  );
}
