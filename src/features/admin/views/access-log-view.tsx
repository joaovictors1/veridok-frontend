"use client";

import { useState } from "react";
import { DataTable, FilterBar, PageHeader, Panel, Select, TableFooter, selectOptions } from "@/components/ui";
import { ROLE_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import type { AccessLogEntry } from "@/types/domain";

export function AccessLogView() {
  const store = useDemoStore();
  const [actor, setActor] = useState("");
  const [action, setAction] = useState("");

  const log = store.db.accessLog;
  const actors = [...new Set(log.map((a) => a.actor))].sort();
  const actions = [...new Set(log.map((a) => a.action))].sort();
  const rows = log
    .filter((a) => (!actor || a.actor === actor) && (!action || a.action === action))
    .sort((a, b) => b.at.localeCompare(a.at));

  return (
    <>
      <PageHeader
        eyebrow="Cadeia de custódia"
        title="Registro de acessos"
        description="Linha do tempo de todas as ações feitas no painel — quem fez, o quê e quando. Cada ação feita nesta demonstração aparece aqui."
      />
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
          caption="Registro de acessos"
          rows={rows}
          rowKey={(a) => `${a.at}-${a.actor}-${a.action}-${a.detail}`}
          columns={[
            { header: "Quando", cell: (a) => <span className="mono">{formatDate(a.at, true)}</span> },
            { header: "Quem", cell: (a) => a.actor },
            { header: "Perfil", cell: (a) => ROLE_LABELS[a.role] ?? "—" },
            { header: "Ação", cell: (a) => a.action },
            { header: "Detalhe", wrap: true, cell: (a) => a.detail },
            { header: "IP", cell: (a) => <span className="mono">{a.ip}</span> },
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
