"use client";

import { serviceLabel } from "@/lib/area-copy";
import { TriangleAlert } from "lucide-react";
import { Button, Sheet } from "@/components/ui";
import { formatCurrency, formatDate } from "@/lib/format";
import { NAV_FORWARD } from "@/lib/view-transitions";
import { useDemoStore } from "@/store/use-demo-store";
import type { CaseRecord } from "@/types/domain";
import { ActionRail } from "./action-rail";
import styles from "./case-preview.module.css";

/**
 * A quick look at a case from the list: who, what, and its next action, which can be taken right here.
 * The full page stays one click away for files, data and the custody log.
 */
export function CasePreview({ record, onClose }: { record: CaseRecord; onClose: () => void }) {
  const store = useDemoStore();
  const client = store.user(record.userId);
  const files = record.fileIds.map((id) => store.fileById(id)).filter((f) => !!f);
  const divergent = files.filter((f) => f.sha256 !== f.currentHash).length;
  const href = `/admin/cases/${record.id}`;

  return (
    <Sheet
      kicker={`Caso ${record.id}`}
      title={client?.name ?? "Cliente"}
      onClose={onClose}
      footer={
        <Button variant="outline" href={href} transitionTypes={[NAV_FORWARD]}>
          Abrir caso completo
        </Button>
      }
    >
      <dl className={styles.facts}>
        <dt>Serviço</dt>
        <dd>
          {serviceLabel(record.service, record.specialty)}
          {record.urgent ? " · urgente" : ""}
        </dd>
        <dt>Enviado em</dt>
        <dd className="mono">{formatDate(record.sentAt)}</dd>
        <dt>Valor</dt>
        <dd className="mono">{formatCurrency(record.amount)}</dd>
        <dt>Arquivos</dt>
        <dd>
          {files.length} {files.length === 1 ? "arquivo" : "arquivos"}
          {divergent > 0 && (
            <span className={styles.warn}>
              <TriangleAlert size={13} className="inline-icon" aria-hidden="true" /> {divergent} com divergência
            </span>
          )}
        </dd>
        {record.lawsuit && (
          <>
            <dt>Processo</dt>
            <dd className="mono">{record.lawsuit}</dd>
          </>
        )}
      </dl>
      <ActionRail record={record} custodyHref={`${href}#custodia`} />
    </Sheet>
  );
}
