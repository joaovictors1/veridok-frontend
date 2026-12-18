"use client";

import { useState } from "react";
import { Heatmap } from "@/components/charts";
import { dailyCounts } from "@/lib/charts";
import {
  CellStack,
  DataTable,
  FilterBar,
  PageHeader,
  Panel,
  Select,
  TableFooter,
  selectOptions,
} from "@/components/ui";
import { ROLE_LABELS } from "@/lib/constants";
import { formatDate, TODAY } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import type { AccessLogEntry } from "@/types/domain";

export function AccessLogView() {
  const store = useDemoStore();
  const [actor, setActor] = useState("");
  const [action, setAction] = useState("");

  const log = store.db.accessLog;
  const activity = dailyCounts(
    log.map((a) => a.at),
    TODAY,
    28,
  );
  const actors = [...new Set(log.map((a) => a.actor))].sort();
  const actions = [...new Set(log.map((a) => a.action))].sort();
  const rows = log
    .filter((a) => (!actor || a.actor === actor) && (!action || a.action === action))
    .sort((a, b) => b.at.localeCompare(a.at));

  return (
    <>
      <PageHeader
        title="Registro de acessos"
        description="Linha do tempo de todas as ações feitas no painel — quem fez, o quê e quando. Cada ação feita nesta demonstração aparece aqui."
      />
      <Panel title="Acessos por dia" subtitle={`Últimas 4 semanas · ${activity.reduce((a, b) => a + b, 0)} ações`}>
        <Heatmap
          counts={activity}
          label={`Acessos por dia nas últimas 4 semanas, total ${activity.reduce((a, b) => a + b, 0)}`}
        />
      </Panel>
      <Panel padded={false}>
        <FilterBar>
          <Select aria-label="Filtrar por pessoa" value={actor} onChange={(e) => setActor(e.target.value)}>
            {selectOptions([["", "Todas as pessoas"], ...actors.map((a) => [a, a] as const)])}
          </Select>
          <Select aria-label="Filtrar por ação" value={action} onChange={(e) => setAction(e.target.value)}>
            {selectOptions([["", "Todas as ações"], ...actions.map((a) => [a, a] as const)])}
          </Select>
        </FilterBar>
        <DataTable<AccessLogEntry>
          onClearFilters={
            actor || action
              ? () => {
                  setActor("");
                  setAction("");
                }
              : undefined
          }
          caption="Registro de acessos"
          rows={rows}
          rowKey={(a) => `${a.at}-${a.actor}-${a.action}-${a.detail}`}
          columns={[
            {
              header: "Quando e onde",
              cell: (a) => (
                <CellStack sub={<span className="mono">IP {a.ip}</span>}>
                  <span className="mono">{formatDate(a.at, true)}</span>
                </CellStack>
              ),
            },
            {
              header: "Quem",
              cell: (a) => (
                <CellStack sub={a.role === "client" ? "Cliente" : (ROLE_LABELS[a.role] ?? "—")}>{a.actor}</CellStack>
              ),
            },
            {
              header: "Ação",
              wrap: true,
              minWidth: "12rem",
              cell: (a) => <CellStack sub={a.detail}>{a.action}</CellStack>,
            },
          ]}
        />
        <TableFooter>
          <span>{rows.length} registro(s)</span>
          <span>Registros não podem ser editados nem apagados</span>
        </TableFooter>
      </Panel>
    </>
  );
}
