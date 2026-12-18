"use client";

import { Lock } from "lucide-react";
import Link from "next/link";
import { NAV_FORWARD } from "@/lib/view-transitions";
import { useState } from "react";
import {
  Avatar,
  Button,
  CellStack,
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
import { AREA_TITLES, type AreaKey } from "@/lib/areas";
import { MEMBER_STATUS, ROLE_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import type { Role, TeamMember } from "@/types/domain";
import { AreaPicker } from "../components/area-picker";
import styles from "./team-view.module.css";

const INVITABLE_ROLES = (Object.keys(ROLE_LABELS) as Role[])
  .filter((r) => r !== "owner")
  .map((r) => [r, ROLE_LABELS[r]] as const);

export function TeamView() {
  const store = useDemoStore();
  const toast = useToast();
  const [inviting, setInviting] = useState(false);
  const [inviteRole, setInviteRole] = useState<Role>("expert");
  const [inviteAreas, setInviteAreas] = useState<AreaKey[]>([]);

  function openInvite() {
    setInviteRole("expert");
    setInviteAreas([]);
    setInviting(true);
  }

  return (
    <>
      <PageHeader
        title="Peritos e equipe"
        description="Pessoas com acesso ao painel. Cada uma recebe um perfil base, que pode ser ajustado permissão por permissão."
        actions={store.can("team.manage") && <Button onClick={openInvite}>+ Convidar pessoa</Button>}
      />

      <Panel padded={false}>
        <DataTable<TeamMember>
          caption="Equipe"
          rows={store.db.team}
          rowKey={(m) => m.id}
          columns={[
            {
              header: "Membro",
              wrap: true,
              minWidth: "12rem",
              cell: (m) => (
                <span className={styles.member}>
                  <Avatar name={m.name} size="sm" />
                  <CellStack sub={m.email}>
                    <Link href={`/admin/team/${m.id}`} transitionTypes={[NAV_FORWARD]} className={styles.open}>
                      {m.name}
                    </Link>
                  </CellStack>
                </span>
              ),
            },
            {
              header: "Perfil",
              cell: (m) => (
                <CellStack
                  sub={
                    <>
                      {m.license || "Sem registro profissional"}
                      {m.areas.length > 0 && <> · {m.areas.map((a) => AREA_TITLES[a]).join(", ")}</>}
                    </>
                  }
                >
                  {ROLE_LABELS[m.role]}
                  {(m.extraPermissions.length > 0 || m.removedPermissions.length > 0) && (
                    <span className={styles.adjusted}> (ajustado)</span>
                  )}
                </CellStack>
              ),
            },
            {
              header: "Situação",
              cell: (m) => (
                <CellStack
                  sub={
                    m.lastAccessAt ? (
                      <>
                        último acesso <span className="mono">{formatDate(m.lastAccessAt, true)}</span>
                      </>
                    ) : (
                      "nunca acessou"
                    )
                  }
                >
                  <StatusPill status={MEMBER_STATUS[m.status]} />
                </CellStack>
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
                role: inviteRole,
                license: String(data.get("license") ?? ""),
                areas: inviteRole === "expert" ? inviteAreas : undefined,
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
                <Select id={id} name="role" value={inviteRole} onChange={(e) => setInviteRole(e.target.value as Role)}>
                  {selectOptions(INVITABLE_ROLES)}
                </Select>
              )}
            </FormField>
            <FormField label="Registro profissional (para peritos)">
              {(id) => <Input id={id} name="license" placeholder="CONPEJ 00.000.0000" />}
            </FormField>
            {inviteRole === "expert" && (
              <AreaPicker legend="Áreas de atuação" value={inviteAreas} onChange={setInviteAreas} />
            )}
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
