"use client";

import Link from "next/link";
import { NAV_FORWARD } from "@/lib/view-transitions";
import { BarChart } from "@/components/charts";
import { CellStack, DataTable, PageHeader, Panel, StatusPill } from "@/components/ui";
import { CONCLUSION_TONE, conclusionLabel } from "@/lib/area-copy";
import { areaOf } from "@/lib/areas";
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
    const checks = [...report.examinedFileIds, store.reportFileId(report)].map((id) => store.checks[id]);
    if (checks.some((c) => c && !c.ok)) return <StatusPill label="Divergência" tone="red" />;
    if (checks.every(Boolean)) return <StatusPill label="Verificado" tone="green" />;
    return <StatusPill label="Aguardando verificação" tone="gray" />;
  }

  return (
    <>
      <PageHeader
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
            {
              header: "Laudo",
              cell: (r) => (
                <CellStack
                  sub={
                    <span className="mono">
                      {r.caseId}
                      {r.versions.length > 1 ? ` · v${r.versions.length}` : ""}
                    </span>
                  }
                >
                  <Link
                    href={`/admin/reports/${r.id}`}
                    transitionTypes={[NAV_FORWARD]}
                    className="mono"
                    aria-label={`Abrir o laudo ${r.id}`}
                  >
                    {r.id}
                  </Link>
                </CellStack>
              ),
            },
            {
              header: "Cliente e perito",
              wrap: true,
              minWidth: "9rem",
              cell: (r) => <CellStack sub={`Perito: ${r.expert}`}>{r.requester}</CellStack>,
            },
            {
              header: "Emissão",
              cell: (r) => <span className="mono">{formatDate(r.issuedAt)}</span>,
            },
            {
              header: "Conclusão",
              cell: (r) => {
                const specialty = store.caseById(r.caseId)!.specialty;
                const conclusion = store.reportConclusion(r);
                return (
                  <StatusPill
                    label={conclusionLabel(conclusion, areaOf(specialty), specialty)}
                    tone={CONCLUSION_TONE[conclusion]}
                  />
                );
              },
            },
            {
              header: "Integridade",
              cell: (r) => (
                <CellStack
                  sub={<span className="mono">PDF {shortHash(store.fileById(store.reportFileId(r))!.sha256)}</span>}
                >
                  {integrity(r)}
                </CellStack>
              ),
            },
          ]}
        />
      </Panel>
    </>
  );
}
