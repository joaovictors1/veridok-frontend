"use client";

import Link from "next/link";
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
import { USER_STATUS } from "@/lib/constants";
import { formatDate, maskDocument, normalizeText } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import type { ClientUser } from "@/types/domain";
import styles from "./users-view.module.css";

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
        eyebrow="Clientes"
        title="Cadastros"
        description="Clientes cadastrados na plataforma. Os dados cadastrais só mudam a partir de um pedido do próprio cliente, aprovado aqui no painel."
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
          onClearFilters={
            search || status
              ? () => {
                  setSearch("");
                  setStatus("");
                }
              : undefined
          }
          caption="Usuários"
          rows={rows}
          rowKey={(u) => u.id}
          columns={[
            {
              header: "Cliente",
              wrap: true,
              minWidth: "10rem",
              cell: (u) => (
                <span className={styles.stack}>
                  <span className={styles.name}>
                    <Link href={`/admin/users/${u.id}/data`} className={styles.open}>
                      {u.name}
                    </Link>
                    {hasPending(u) && (
                      <span className={styles.pending} title="Pedido de alteração pendente">
                        <span className="sr-only">Pedido de alteração pendente</span>
                      </span>
                    )}
                  </span>
                  <span className={styles.sub}>{u.email}</span>
                </span>
              ),
            },
            {
              header: "Documento",
              wrap: true,
              minWidth: "10rem",
              cell: (u) => (
                <span className={styles.stack}>
                  <span className="mono">{maskDocument(u.document)}</span>
                  <span className={styles.sub}>{u.qualification.split(" — ")[0]}</span>
                </span>
              ),
            },
            { header: "Casos", cell: (u) => store.db.cases.filter((c) => c.userId === u.id).length },
            {
              header: "Situação",
              cell: (u) => (
                <span className={styles.stack}>
                  <StatusPill status={USER_STATUS[u.status]} />
                  <span className={styles.sub}>
                    cadastro em <span className="mono">{formatDate(u.registeredAt)}</span>
                  </span>
                </span>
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
