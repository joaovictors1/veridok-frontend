"use client";

import Link from "next/link";
import { NAV_FORWARD } from "@/lib/view-transitions";
import { BarChart } from "@/components/charts";
import { DataTable, PageHeader, Panel, StatusPill } from "@/components/ui";
import { CONCLUSION_LABELS, CONCLUSION_TONE } from "@/lib/constants";
import { formatDate, shortHash, TODAY } from "@/lib/format";
import { monthKeys } from "@/lib/charts";

const MONTH_SHORT = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
import { useDemoStore } from "@/store/use-demo-store";
import type { ExpertReport } from "@/types/domain";
import { visibleReports } from "../helpers";

export function ReportsView() {
  const store = useDemoStore();
  const rows = visibleReports(store)
    .slice()
    .sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));

  const months = monthKeys(TODAY, 6);
  const monthLabels = months.map((m) => MONTH_SHORT[Number(m.slice(5, 7)) - 1]);
  const perMonth = months.map((m) => rows.filter((r) => r.issuedAt.startsWith(m)).length);

  function integrity(report: ExpertReport) {
    const checks = [...report.examinedFileIds, report.reportFileId].map((id) => store.checks[id]);
    if (checks.some((c) => c && !c.ok)) return <StatusPill label="✕ Divergência" tone="red" />;
    if (checks.every(Boolean)) return <StatusPill label="Verificado" tone="green" />;
    return <StatusPill label="Aguardando verificação" tone="gray" />;
  }

  return (
    <>
      <PageHeader
        eyebrow="Casos"
        title="Laudos emitidos"
        description="Cada laudo fica vinculado aos arquivos originais que examinou. Os originais não podem ser substituídos nem apagados."
      />
      <Panel title="Laudos emitidos por mês" subtitle="Últimos 6 meses">
        <BarChart
          values={perMonth}
          labels={monthLabels}
          label={`Laudos emitidos por mês: ${perMonth.map((v, i) => `${monthLabels[i]} ${v}`).join(", ")}`}
        />
      </Panel>
      <Panel padded={false}>
        <DataTable<ExpertReport>
          caption="Laudos emitidos"
          rows={rows}
          rowKey={(r) => r.id}
          empty="Nenhum laudo emitido."
          columns={[
            { header: "Laudo", cell: (r) => <span className="mono">{r.id}</span> },
            { header: "Caso", cell: (r) => <span className="mono">{r.caseId}</span> },
            { header: "Cliente", cell: (r) => r.requester },
            { header: "Perito", cell: (r) => r.expert },
            { header: "Emissão", cell: (r) => formatDate(r.issuedAt) },
            {
              header: "Conclusão",
              cell: (r) => <StatusPill label={CONCLUSION_LABELS[r.conclusion]} tone={CONCLUSION_TONE[r.conclusion]} />,
            },
            {
              header: "Hash do PDF",
              cell: (r) => (
                <span className="mono" style={{ fontSize: "0.8125rem", color: "var(--graphite)" }}>
                  {shortHash(store.fileById(r.reportFileId)!.sha256)}
                </span>
              ),
            },
            { header: "Integridade", cell: integrity },
            {
              header: "",
              cell: (r) => (
                <Link
                  href={`/admin/reports/${r.id}`}
                  transitionTypes={[NAV_FORWARD]}
                  style={{ fontWeight: 500, textDecoration: "none" }}
                >
                  Abrir
                </Link>
              ),
            },
          ]}
        />
      </Panel>
    </>
  );
}
