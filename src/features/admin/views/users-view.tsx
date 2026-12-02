"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Button,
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
import { USER_STATUS } from "@/lib/constants";
import { formatDate, maskDocument, normalizeText } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import type { ClientUser } from "@/types/domain";

export function UsersView() {
  const store = useDemoStore();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const term = normalizeText(search);
  const rows = store.db.users.filter(
    (u) =>
      (!term || normalizeText(`${u.name} ${u.document} ${u.email}`).includes(term)) && (!status || u.status === status),
  );
  const hasPending = (u: ClientUser) => store.db.requests.some((r) => r.userId === u.id && r.status === "pending");

  return (
    <>
      <PageHeader
        eyebrow="Operação"
        title="Usuários"
        description="Clientes cadastrados na plataforma. Os dados cadastrais só mudam a partir de um pedido do próprio cliente, aprovado aqui no painel."
        actions={
          store.can("view.requests") && (
            <Button variant="outline" href="/admin/change-requests/pending">
              Pedidos de alteração
            </Button>
          )
        }
      />
      <Panel padded={false}>
        <FilterBar>
          <Input
            type="search"
            aria-label="Buscar usuários"
            placeholder="Buscar por nome, CPF/CNPJ ou e-mail"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select aria-label="Filtrar por situação" value={status} onChange={(e) => setStatus(e.target.value)}>
            {selectOptions([
              ["", "Todas as situações"],
              ...Object.entries(USER_STATUS).map(([k, v]) => [k, v[0]] as const),
            ])}
          </Select>
        </FilterBar>
        <DataTable<ClientUser>
          caption="Usuários"
          rows={rows}
          rowKey={(u) => u.id}
          columns={[
            {
              header: "Nome",
              cell: (u) => (
                <>
                  <strong style={{ fontWeight: 500 }}>{u.name}</strong>
                  {hasPending(u) && (
                    <span
                      title="Pedido de alteração pendente"
                      aria-label="Pedido de alteração pendente"
                      style={{
                        display: "inline-block",
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: "#e5484d",
                        marginLeft: 6,
                      }}
                    />
                  )}
                </>
              ),
            },
            { header: "CPF/CNPJ", cell: (u) => <span className="mono">{maskDocument(u.document)}</span> },
            { header: "Qualificação", cell: (u) => u.qualification.split(" — ")[0] },
            { header: "E-mail (login)", cell: (u) => u.email },
            { header: "Casos", cell: (u) => store.db.cases.filter((c) => c.userId === u.id).length },
            { header: "Cadastro", cell: (u) => formatDate(u.registeredAt) },
            { header: "Situação", cell: (u) => <StatusPill status={USER_STATUS[u.status]} /> },
            {
              header: "",
              cell: (u) => (
                <Link href={`/admin/users/${u.id}/data`} style={{ fontWeight: 500, textDecoration: "none" }}>
                  Abrir ficha
                </Link>
              ),
            },
          ]}
        />
        <TableFooter>
          <span>
            {rows.length} de {store.db.users.length} usuários
          </span>
          <span>● pedido de alteração pendente</span>
        </TableFooter>
      </Panel>
    </>
  );
}
