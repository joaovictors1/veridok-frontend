"use client";

import Link from "next/link";
import { NAV_FORWARD } from "@/lib/view-transitions";
import { useState } from "react";
import {
  DataTable,
  FilterBar,
  Input,
  PageHeader,
  Panel,
  Select,
  StatusPill,
  TableFooter,
  selectOptions,
} from "@/components/ui";
import { CASE_STATUS, SERVICE_LABELS } from "@/lib/constants";
import { formatCurrency, formatDateTimeShort, maskDocument, maskIp, normalizeText } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import type { CaseRecord } from "@/types/domain";
import { visibleCases } from "../helpers";

export function CasesView() {
  const store = useDemoStore();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [service, setService] = useState("");

  const all = visibleCases(store);
  const term = normalizeText(search);
  const rows = all
    .filter((c) => {
      const user = store.user(c.userId)!;
      return (
        (!term || normalizeText(`${c.id} ${user.name} ${user.document}`).includes(term)) &&
        (!status || c.status === status) &&
        (!service || c.service === service)
      );
    })
    .sort((a, b) => b.sentAt.localeCompare(a.sentAt));

  return (
    <>
      <PageHeader
        eyebrow="Operação"
        title="Casos"
        description="Visão geral dos casos recebidos, com os registros que sustentam a cadeia de custódia de cada arquivo."
      />
      <Panel title="Casos recebidos" subtitle="Ordenados do mais recente" padded={false}>
        <FilterBar>
          <Input
            type="search"
            aria-label="Buscar casos"
            placeholder="Buscar por nome, CPF/CNPJ ou nº do caso"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select aria-label="Filtrar por status" value={status} onChange={(e) => setStatus(e.target.value)}>
            {selectOptions([
              ["", "Todos os status"],
              ...Object.entries(CASE_STATUS).map(([k, v]) => [k, v[0]] as const),
            ])}
          </Select>
          <Select aria-label="Filtrar por serviço" value={service} onChange={(e) => setService(e.target.value)}>
            {selectOptions([["", "Todos os serviços"], ...Object.entries(SERVICE_LABELS)])}
          </Select>
        </FilterBar>
        <DataTable<CaseRecord>
          caption="Casos recebidos"
          rows={rows}
          rowKey={(c) => c.id}
          columns={[
            { header: "Caso", cell: (c) => <span className="mono">#{c.id}</span> },
            { header: "Solicitante", cell: (c) => store.user(c.userId)?.name },
            {
              header: "CPF/CNPJ",
              cell: (c) => <span className="mono">{maskDocument(store.user(c.userId)!.document)}</span>,
            },
            { header: "Serviço", cell: (c) => SERVICE_LABELS[c.service] },
            { header: "Escritas", cell: (c) => c.signatures ?? "—" },
            { header: "Envio", cell: (c) => <span className="mono">{formatDateTimeShort(c.sentAt)}</span> },
            { header: "IP de origem", cell: (c) => <span className="mono">{maskIp(c.ip)}</span> },
            {
              header: "Valor",
              cell: (c) => (
                <>
                  {formatCurrency(c.amount)}
                  {c.urgent && <span style={{ fontSize: "0.8125rem", color: "var(--graphite)" }}> (urgente)</span>}
                </>
              ),
            },
            { header: "Status", cell: (c) => <StatusPill status={CASE_STATUS[c.status]} /> },
            {
              header: "",
              cell: (c) => (
                <Link
                  href={`/admin/cases/${c.id}`}
                  transitionTypes={[NAV_FORWARD]}
                  style={{ fontWeight: 500, textDecoration: "none" }}
                >
                  Abrir
                </Link>
              ),
            },
          ]}
        />
        <TableFooter>
          <span>
            Exibindo {rows.length} de {all.length} casos
          </span>
          <span>{store.session.role === "expert" ? "Somente casos atribuídos a você" : ""}</span>
        </TableFooter>
      </Panel>
    </>
  );
}
