"use client";

import { serviceLabel } from "@/lib/area-copy";
import { Lock } from "lucide-react";
import Link from "next/link";
import { NAV_FORWARD } from "@/lib/view-transitions";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  Alert,
  Button,
  ConfirmDialog,
  DialogPresence,
  DataTable,
  EmptyState,
  PageHeader,
  Panel,
  Select,
  StatusPill,
  Timeline,
  selectOptions,
  useSafeAction,
  useToast,
} from "@/components/ui";
import { CASE_STATUS, MEMBER_STATUS, ROLE_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { OWNER_ONLY_PERMISSIONS, PERMISSION_GROUPS, PERMISSION_LABELS, permissionsOf } from "@/lib/permissions";
import { useDemoStore } from "@/store/use-demo-store";
import type { AreaKey } from "@/lib/areas";
import type { Permission, Role } from "@/types/domain";
import { AreaPicker } from "../components/area-picker";
import styles from "./member-detail-view.module.css";

const ASSIGNABLE_ROLES = (Object.keys(ROLE_LABELS) as Role[])
  .filter((r) => r !== "owner")
  .map((r) => [r, `Perfil base: ${ROLE_LABELS[r]}`] as const);

function MemberAreas({ memberId }: { memberId: string }) {
  const store = useDemoStore();
  const toast = useToast();
  const safely = useSafeAction();
  const member = store.memberById(memberId)!;
  const [draft, setDraft] = useState<AreaKey[]>(member.areas);
  const editable = store.can("team.manage") && member.status !== "deactivated";
  const changed = draft.join() !== member.areas.join();

  return (
    <Panel title="Áreas de atuação" subtitle="Só peritos destas áreas recebem e revisam os casos delas">
      <AreaPicker legend="Áreas de atuação" value={draft} onChange={setDraft} disabled={!editable} />
      {editable && (
        <div className={styles.areaActions}>
          {draft.length === 0 && <p className={styles.note}>Um perito precisa atender ao menos uma área.</p>}
          <Button
            size="sm"
            disabled={draft.length === 0 || !changed}
            onClick={() =>
              safely(() => {
                store.setMemberAreas(member.id, draft);
                toast("Áreas atualizadas e registradas.");
              })
            }
          >
            Salvar áreas
          </Button>
        </div>
      )}
    </Panel>
  );
}

export function MemberDetailView() {
  const { id } = useParams<{ id: string }>();
  const store = useDemoStore();
  const toast = useToast();
  const safely = useSafeAction();
  const [deactivating, setDeactivating] = useState(false);

  const member = store.memberById(id);
  if (!member) {
    return (
      <EmptyState
        title="Não encontrado"
        action={
          <Button variant="outline" href="/admin/team">
            Voltar
          </Button>
        }
      >
        O registro solicitado não existe ou foi removido desta demonstração.
      </EmptyState>
    );
  }

  const permissions = permissionsOf(member);
  const isOwner = member.role === "owner";
  const canManage = store.can("team.manage");
  const cases = store.db.cases.filter((c) => c.expert === member.name);
  const activity = store.db.accessLog
    .filter((a) => a.actor === member.name)
    .slice(-8)
    .reverse();

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Peritos e equipe", href: "/admin/team" }, { label: member.name }]}
        title={member.name}
        description={`${ROLE_LABELS[member.role]}${member.license ? ` · ${member.license}` : ""} · ${member.email}`}
        actions={
          <>
            <StatusPill status={MEMBER_STATUS[member.status]} />
            {canManage && !isOwner && member.status !== "deactivated" && (
              <Button size="sm" variant="danger" onClick={() => setDeactivating(true)}>
                Desativar acesso
              </Button>
            )}
          </>
        }
      />

      {member.status === "invited" && (
        <Alert tone="blue">
          Convite enviado para {member.email}. A pessoa cria a própria senha ao aceitar — ninguém da equipe a define ou
          vê.
        </Alert>
      )}

      <div className={styles.columns}>
        <Panel
          title="Perfil e permissões"
          actions={
            !isOwner && canManage ? (
              <Select
                aria-label="Perfil base"
                value={member.role}
                onChange={(e) => store.changeMemberRole(member.id, e.target.value as Role)}
              >
                {selectOptions(ASSIGNABLE_ROLES)}
              </Select>
            ) : undefined
          }
        >
          {isOwner ? (
            <p className={styles.note}>O Admin tem todas as permissões.</p>
          ) : !canManage ? (
            <p className={styles.note}>Só quem gerencia a equipe muda permissões. Aqui você só consulta.</p>
          ) : (
            member.status === "deactivated" && (
              <p className={styles.note}>Membro desativado: reative para mudar as permissões.</p>
            )
          )}
          {PERMISSION_GROUPS.map(([group, list]) => (
            <fieldset key={group} className={styles.group}>
              <legend>{group}</legend>
              {list.map((permission) => {
                const ownerOnly = OWNER_ONLY_PERMISSIONS.includes(permission);
                const locked = ownerOnly || isOwner || !canManage || member.status === "deactivated";
                return (
                  <label key={permission} className={`${styles.perm} ${ownerOnly ? styles.locked : ""}`}>
                    <input
                      type="checkbox"
                      checked={permissions.includes(permission)}
                      disabled={locked}
                      onChange={() =>
                        safely(() => {
                          store.togglePermission(member.id, permission as Permission);
                          toast("Permissão atualizada e registrada.");
                        })
                      }
                    />
                    <span>{PERMISSION_LABELS[permission]}</span>
                    {ownerOnly && (
                      <span className={styles.lock}>
                        <Lock size={12} aria-hidden="true" />
                        exclusiva do Admin
                      </span>
                    )}
                  </label>
                );
              })}
            </fieldset>
          ))}
        </Panel>

        <div>
          {(member.role === "expert" || member.role === "owner") && (
            <MemberAreas key={member.areas.join()} memberId={member.id} />
          )}
          <Panel title="Casos atribuídos" subtitle={String(cases.length)} padded={false}>
            <DataTable
              caption="Casos atribuídos"
              rows={cases}
              rowKey={(c) => c.id}
              empty="Nenhum caso atribuído."
              columns={[
                {
                  header: "Caso",
                  cell: (c) => (
                    <Link
                      className="mono"
                      href={`/admin/cases/${c.id}`}
                      transitionTypes={[NAV_FORWARD]}
                      style={{ color: "var(--blue)", textDecoration: "none" }}
                    >
                      #{c.id}
                    </Link>
                  ),
                },
                { header: "Serviço", cell: (c) => serviceLabel(c.service, c.specialty) },
                { header: "Status", cell: (c) => <StatusPill status={CASE_STATUS[c.status]} /> },
              ]}
            />
          </Panel>
          <Panel title="Atividade recente">
            {activity.length ? (
              <Timeline
                items={activity.map((a) => ({ when: formatDate(a.at, true), content: `${a.action} · ${a.detail}` }))}
              />
            ) : (
              <p className={styles.note}>Sem atividade registrada.</p>
            )}
          </Panel>
        </div>
      </div>

      <DialogPresence>
        {deactivating && (
          <ConfirmDialog
            key="deactivate"
            title="Desativar acesso"
            confirmLabel="Desativar"
            danger
            reasonLabel="Motivo (fica registrado no histórico)"
            onClose={() => setDeactivating(false)}
            onConfirm={(reason) => {
              store.deactivateMember(member.id, reason);
              toast("Acesso desativado.", "warning");
            }}
          >
            <p>
              <strong>{member.name}</strong> perde o acesso ao painel. O histórico de ações dessa pessoa é preservado.
            </p>
          </ConfirmDialog>
        )}
      </DialogPresence>
    </>
  );
}
