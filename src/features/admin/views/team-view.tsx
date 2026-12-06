"use client";

import { Lock } from "lucide-react";
import Link from "next/link";
import { NAV_FORWARD } from "@/lib/view-transitions";
import { useState } from "react";
import {
  Avatar,
  Button,
  DataTable,
  FormField,
  Input,
  DialogPresence,
  Modal,
  PageHeader,
  Panel,
  Select,
  StatusPill,
  selectOptions,
  useToast,
} from "@/components/ui";
import { MEMBER_STATUS, ROLE_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import type { Role, TeamMember } from "@/types/domain";

const INVITABLE_ROLES = (Object.keys(ROLE_LABELS) as Role[])
  .filter((r) => r !== "owner")
  .map((r) => [r, ROLE_LABELS[r]] as const);

export function TeamView() {
  const store = useDemoStore();
  const toast = useToast();
  const [inviting, setInviting] = useState(false);

  return (
    <>
      <PageHeader
        eyebrow="Equipe"
        title="Peritos e equipe"
        description="Pessoas com acesso ao painel. Cada uma recebe um perfil base, que pode ser ajustado permissão por permissão."
        actions={store.can("team.manage") && <Button onClick={() => setInviting(true)}>+ Convidar pessoa</Button>}
      />

      <Panel padded={false}>
        <DataTable<TeamMember>
          caption="Equipe"
          rows={store.db.team}
          rowKey={(m) => m.id}
          columns={[
            {
              header: "Nome",
              cell: (m) => (
                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                  <Avatar name={m.name} size="sm" />
                  {m.name}
                </span>
              ),
            },
            {
              header: "Perfil",
              cell: (m) => (
                <>
                  {ROLE_LABELS[m.role]}
                  {(m.extraPermissions.length > 0 || m.removedPermissions.length > 0) && (
                    <span style={{ fontSize: "0.8125rem", color: "var(--graphite)" }}> (ajustado)</span>
                  )}
                </>
              ),
            },
            { header: "Registro profissional", cell: (m) => m.license || "—" },
            { header: "E-mail", cell: (m) => m.email },
            { header: "Situação", cell: (m) => <StatusPill status={MEMBER_STATUS[m.status]} /> },
            { header: "Último acesso", cell: (m) => (m.lastAccessAt ? formatDate(m.lastAccessAt, true) : "—") },
            {
              header: "",
              cell: (m) => (
                <Link
                  href={`/admin/team/${m.id}`}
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

      <Panel title="Perfis base" padded={false}>
        <DataTable
          caption="Perfis base"
          rows={[
            { role: "Admin", sees: "Tudo", can: "Tudo, inclusive gerenciar a equipe" },
            { role: "Perito", sees: "Casos atribuídos a ele, laudos que emitiu", can: "Registrar exame, emitir laudo" },
            {
              role: "Atendimento",
              sees: "Usuários, casos, pedidos de alteração",
              can: "Aprovar pedidos simples (telefone, e-mail, senha)",
            },
            { role: "Financeiro", sees: "Financeiro e cobrança", can: "Confirmar pagamento, reemitir boleto" },
          ]}
          rowKey={(r) => r.role}
          columns={[
            { header: "Perfil", cell: (r) => r.role },
            { header: "Vê", wrap: true, cell: (r) => r.sees },
            { header: "Pode fazer", wrap: true, cell: (r) => r.can },
          ]}
        />
        <p style={{ padding: "1rem 1.25rem", fontSize: "0.9375rem", color: "var(--graphite)" }}>
          <Lock size={14} className="inline-icon" aria-hidden="true" /> Sempre exclusivas do Admin: gerenciar a equipe,
          aprovar troca de nome/CPF/CNPJ e exportar a auditoria completa.
        </p>
      </Panel>

      <DialogPresence>
        {inviting && (
          <Modal
            key="invite"
            title="Convidar pessoa para a equipe"
            submitLabel="Enviar convite"
            onClose={() => setInviting(false)}
            onSubmit={(data) => {
              const email = String(data.get("email") ?? "");
              store.inviteMember({
                name: String(data.get("name") ?? ""),
                email,
                role: String(data.get("role")) as Role,
                license: String(data.get("license") ?? ""),
              });
              toast(`Convite enviado para ${email}.`);
            }}
          >
            <FormField label="Nome completo">{(id) => <Input id={id} name="name" autoComplete="off" />}</FormField>
            <FormField label="E-mail">
              {(id) => <Input id={id} name="email" type="email" autoComplete="off" />}
            </FormField>
            <FormField label="Perfil base">
              {(id) => (
                <Select id={id} name="role" defaultValue="expert">
                  {selectOptions(INVITABLE_ROLES)}
                </Select>
              )}
            </FormField>
            <FormField label="Registro profissional (para peritos)">
              {(id) => <Input id={id} name="license" placeholder="CONPEJ 00.000.0000" />}
            </FormField>
            <p style={{ fontSize: "0.875rem", color: "var(--graphite)" }}>
              A pessoa recebe um link por e-mail e cria a própria senha. As permissões podem ser ajustadas depois, na
              ficha.
            </p>
          </Modal>
        )}
      </DialogPresence>
    </>
  );
}
