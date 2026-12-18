"use client";

import { serviceLabel } from "@/lib/area-copy";
import Link from "next/link";
import { NAV_FORWARD } from "@/lib/view-transitions";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  Alert,
  Button,
  ConfirmDialog,
  DialogPresence,
  CellStack,
  DataTable,
  EmptyState,
  Field,
  FieldGrid,
  PageHeader,
  Panel,
  StatusPill,
  TabNav,
  useToast,
} from "@/components/ui";
import { CASE_STATUS, REQUEST_TYPE_LABELS, USER_STATUS } from "@/lib/constants";
import { formatCurrency, formatDate, maskIp } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import { segmentForStatus } from "./change-requests-view";

type TabKey = "data" | "cases" | "history" | "access";
const TAB_KEYS: TabKey[] = ["data", "cases", "history", "access"];

export function UserDetailView() {
  const { id, tab } = useParams<{ id: string; tab: string }>();
  const store = useDemoStore();
  const toast = useToast();
  const [dialog, setDialog] = useState<"suspend" | "reactivate" | null>(null);

  const user = store.user(id);
  const activeTab = tab as TabKey;

  if (!user || !TAB_KEYS.includes(activeTab)) {
    return (
      <EmptyState
        title="Não encontrado"
        action={
          <Button variant="outline" href="/admin/users">
            Voltar
          </Button>
        }
      >
        O registro solicitado não existe ou foi removido desta demonstração.
      </EmptyState>
    );
  }

  const cases = store.db.cases.filter((c) => c.userId === user.id);
  const open = store.db.requests.filter(
    (r) => r.userId === user.id && (r.status === "pending" || r.status === "awaitingConfirmation"),
  );
  const tabs = [
    { key: "data", label: "Dados cadastrais" },
    { key: "cases", label: "Casos", count: cases.length },
    { key: "history", label: "Histórico de alterações", count: user.history.length },
    { key: "access", label: "Acessos", count: user.logins.length },
  ] as const;

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Usuários", href: "/admin/users" }, { label: user.name }]}
        title={user.name}
        description={`${user.qualification} · ${cases.length} caso(s) · ${store.deliveredCount(user.id)} laudo(s) emitido(s)`}
        actions={
          <>
            <StatusPill status={USER_STATUS[user.status]} />
            {store.can("user.suspend") &&
              (user.status === "suspended" ? (
                <Button variant="outline" onClick={() => setDialog("reactivate")}>
                  Reativar conta
                </Button>
              ) : (
                <Button variant="danger" onClick={() => setDialog("suspend")}>
                  Suspender conta
                </Button>
              ))}
          </>
        }
      />

      <TabNav
        label="Seções da ficha"
        items={tabs.map((t) => ({
          href: `/admin/users/${user.id}/${t.key}`,
          label: t.label,
          count: "count" in t ? t.count : undefined,
          active: t.key === activeTab,
        }))}
      />

      {activeTab === "data" && (
        <>
          {open.length > 0 && (
            <Alert tone="blue">
              <span>
                <strong>{open.length} pedido(s) em aberto</strong> para este cadastro:{" "}
                {open.map((r) => REQUEST_TYPE_LABELS[r.type]).join(", ")}.{" "}
                <Link href={`/admin/change-requests/${segmentForStatus(open[0].status)}`}>Analisar pedido</Link>
              </span>
            </Alert>
          )}
          <Panel title="Dados cadastrais" subtitle="Somente leitura">
            <FieldGrid>
              <Field label="Nome / razão social">{user.name}</Field>
              <Field label={user.documentKind}>
                <span className="mono">{user.document}</span>
              </Field>
              <Field label="Qualificação">{user.qualification}</Field>
              <Field label="Inscrição na OAB">{user.barId}</Field>
              <Field label="Telefone com WhatsApp">{user.phone}</Field>
              <Field label="E-mail (login)">{user.email}</Field>
              <Field label="Senha">Definida pelo cliente — não visível para a equipe</Field>
              <Field label="Cadastro em">{formatDate(user.registeredAt)}</Field>
            </FieldGrid>
            <p style={{ margin: "1rem 0 0", fontSize: "0.875rem", color: "var(--graphite)" }}>
              Alterações são feitas a partir de um pedido do cliente, na área do cliente, e passam por aprovação neste
              painel. Toda decisão fica registrada no histórico.
            </p>
          </Panel>
          <Panel title="Documentos de validação do cadastro">
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {user.validationDocuments.map((d) => (
                <span
                  key={d}
                  style={{
                    border: "1px solid var(--fiber)",
                    background: "var(--surface)",
                    borderRadius: 4,
                    padding: "0.25rem 0.625rem",
                    fontSize: "0.875rem",
                  }}
                >
                  📎 {d}
                </span>
              ))}
            </div>
          </Panel>
        </>
      )}

      {activeTab === "cases" && (
        <Panel padded={false}>
          <DataTable
            caption="Casos do usuário"
            rows={cases}
            rowKey={(c) => c.id}
            empty="Nenhum caso enviado."
            columns={[
              {
                header: "Caso",
                wrap: true,
                minWidth: "12rem",
                cell: (c) => (
                  <CellStack sub={serviceLabel(c.service, c.specialty)}>
                    {store.can("view.cases") ? (
                      <Link
                        href={`/admin/cases/${c.id}`}
                        transitionTypes={[NAV_FORWARD]}
                        className="mono"
                        aria-label={`Abrir o caso ${c.id}`}
                      >
                        {c.id}
                      </Link>
                    ) : (
                      <span className="mono">{c.id}</span>
                    )}
                  </CellStack>
                ),
              },
              { header: "Envio", cell: (c) => <span className="mono">{formatDate(c.sentAt)}</span> },
              { header: "Valor", cell: (c) => formatCurrency(c.amount) },
              { header: "Status", cell: (c) => <StatusPill status={CASE_STATUS[c.status]} /> },
            ]}
          />
        </Panel>
      )}

      {activeTab === "history" && (
        <Panel padded={false}>
          <DataTable
            caption="Histórico de alterações"
            rows={user.history.slice().reverse()}
            rowKey={(h) => `${h.at}-${h.field}`}
            empty="Nenhuma alteração registrada desde o cadastro."
            columns={[
              { header: "Data", cell: (h) => <span className="mono">{formatDate(h.at, true)}</span> },
              {
                header: "Alteração",
                wrap: true,
                minWidth: "12rem",
                cell: (h) => (
                  <CellStack sub={`antes: ${h.before}`}>
                    {h.field}: {h.after}
                  </CellStack>
                ),
              },
              {
                header: "Decisão",
                cell: (h) => <CellStack sub={<span className="mono">{h.requestId}</span>}>{h.decidedBy}</CellStack>,
              },
              {
                header: "Resultado",
                wrap: true,
                minWidth: "12rem",
                cell: (h) => (
                  <CellStack sub={h.reason && h.reason !== "—" ? `motivo: ${h.reason}` : null}>{h.result}</CellStack>
                ),
              },
            ]}
          />
        </Panel>
      )}

      {activeTab === "access" && (
        <Panel padded={false}>
          <DataTable
            caption="Acessos do usuário"
            rows={user.logins}
            rowKey={(l) => l.at}
            columns={[
              { header: "Data", cell: (l) => <span className="mono">{formatDate(l.at, true)}</span> },
              { header: "IP", cell: (l) => <span className="mono">{maskIp(l.ip, 1)}</span> },
              { header: "Evento", cell: () => "Login na área do cliente" },
            ]}
          />
        </Panel>
      )}

      <DialogPresence>
        {dialog === "suspend" && (
          <ConfirmDialog
            key="suspend"
            title="Suspender conta"
            confirmLabel="Suspender"
            danger
            reasonLabel="Motivo (fica registrado no histórico)"
            onClose={() => setDialog(null)}
            onConfirm={(reason) => {
              store.suspendUser(user.id, reason);
              toast("Conta suspensa e registrada no histórico.");
            }}
          >
            <p>
              A conta de <strong>{user.name}</strong> ficará sem acesso à área do cliente. Casos e laudos continuam
              preservados.
            </p>
          </ConfirmDialog>
        )}
        {dialog === "reactivate" && (
          <ConfirmDialog
            key="reactivate"
            title="Reativar conta"
            confirmLabel="Reativar"
            reasonLabel="Motivo (fica registrado no histórico)"
            onClose={() => setDialog(null)}
            onConfirm={(reason) => {
              store.reactivateUser(user.id, reason);
              toast("Conta reativada.");
            }}
          >
            <p>
              A conta de <strong>{user.name}</strong> volta a ter acesso.
            </p>
          </ConfirmDialog>
        )}
      </DialogPresence>
    </>
  );
}
