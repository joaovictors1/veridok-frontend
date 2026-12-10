"use client";

import { ArrowRight, FileText, Lock, Paperclip } from "lucide-react";
import { useParams } from "next/navigation";
import { useId, useState } from "react";
import {
  Alert,
  Button,
  ConfirmDialog,
  DialogPresence,
  EmptyState,
  PageHeader,
  Panel,
  StatusPill,
  TabNav,
  useToast,
} from "@/components/ui";
import { REQUEST_STATUS, REQUEST_TYPE_LABELS } from "@/lib/constants";
import { formatDate, maskEmail, pluralize } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import type { ChangeRequest, ChangeRequestStatus } from "@/types/domain";
import type { Decision } from "../components/request-triage";
import { RequestTriage } from "../components/request-triage";
import { UserLink } from "../helpers";
import styles from "./change-requests-view.module.css";

const TABS: ReadonlyArray<readonly [ChangeRequestStatus, string, string]> = [
  ["pending", "pending", "Pendentes"],
  ["awaitingConfirmation", "awaiting", "Aguardando confirmação"],
  ["completed", "completed", "Concluídos"],
  ["refused", "refused", "Recusados"],
];

/** URL segment → request status (segments are English, kebab-friendly). */
const SEGMENT_STATUS: Record<string, ChangeRequestStatus> = {
  pending: "pending",
  awaiting: "awaitingConfirmation",
  completed: "completed",
  refused: "refused",
};
const STATUS_SEGMENT: Record<ChangeRequestStatus, string> = {
  pending: "pending",
  awaitingConfirmation: "awaiting",
  completed: "completed",
  refused: "refused",
};

export function segmentForStatus(status: ChangeRequestStatus): string {
  return STATUS_SEGMENT[status];
}

type Dialog = { kind: "approve" | "refuse"; id: string } | null;

export function ChangeRequestsView() {
  const { status: segment } = useParams<{ status: string }>();
  const store = useDemoStore();
  const toast = useToast();
  const [dialog, setDialog] = useState<Dialog>(null);
  const [decided, setDecided] = useState<Decision[]>([]);

  const status = SEGMENT_STATUS[segment];
  if (!status) {
    return (
      <EmptyState
        title="Não encontrado"
        action={
          <Button variant="outline" href="/admin/change-requests/pending">
            Voltar
          </Button>
        }
      >
        O registro solicitado não existe ou foi removido desta demonstração.
      </EmptyState>
    );
  }

  const list = store.db.requests
    .filter((r) => r.status === status)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const dialogRequest = dialog ? store.requestById(dialog.id) : undefined;
  // The pending queue is worked oldest first, one request at a time.
  const queue = status === "pending" ? list.slice().reverse() : [];

  function approveToast(r: ChangeRequest) {
    const user = store.user(r.userId)!;
    if (r.type === "email") return `Aprovado — link de confirmação enviado para ${r.after}.`;
    if (r.type === "password") return `Aprovado — link de redefinição enviado para ${maskEmail(user.email)}.`;
    return "Pedido aprovado e cadastro atualizado.";
  }

  return (
    <>
      <PageHeader
        title="Pedidos de alteração"
        description="Alterações cadastrais solicitadas pelos clientes. Nada muda no cadastro sem aprovação, e toda decisão fica no histórico do usuário e no registro de acessos."
      />
      <TabNav
        label="Situação dos pedidos"
        items={TABS.map(([key, seg, label]) => ({
          href: `/admin/change-requests/${seg}`,
          label,
          count: store.db.requests.filter((r) => r.status === key).length,
          active: key === status,
        }))}
      />
      {status === "pending" ? (
        <RequestTriage
          queue={queue}
          decided={decided}
          paused={dialog !== null}
          onApprove={(r) => setDialog({ kind: "approve", id: r.id })}
          onRefuse={(r) => setDialog({ kind: "refuse", id: r.id })}
          renderNote={(r) => <DeliveredReportsNote request={r} />}
        />
      ) : (
        <Panel padded={false}>
          {list.length === 0 && <p className={styles.none}>Nenhum pedido nesta situação.</p>}
          {list.map((r) => (
            <RequestCard
              key={r.id}
              request={r}
              onApprove={() => setDialog({ kind: "approve", id: r.id })}
              onRefuse={() => setDialog({ kind: "refuse", id: r.id })}
              onSimulateConfirmation={() => {
                store.confirmEmailChange(r.id);
                toast("Cliente confirmou o novo e-mail (simulado). Login atualizado.");
              }}
            />
          ))}
        </Panel>
      )}

      <DialogPresence>
        {dialog?.kind === "approve" && dialogRequest && (
          <ConfirmDialog
            key={`approve-${dialogRequest.id}`}
            title={`Aprovar ${REQUEST_TYPE_LABELS[dialogRequest.type].toLowerCase()}`}
            confirmLabel={status === "pending" ? "Aprovar e ir para o próximo" : "Aprovar"}
            acknowledge={
              dialogRequest.attachment && store.permissionForRequest(dialogRequest) === "request.approveIdentity"
                ? `Conferi ${dialogRequest.attachment} e ele comprova a alteração.`
                : undefined
            }
            onClose={() => setDialog(null)}
            onConfirm={() => {
              store.approveRequest(dialogRequest.id);
              setDecided((d) => [...d, { id: dialogRequest.id, outcome: "approved" }]);
              toast(approveToast(dialogRequest));
            }}
          >
            <p>
              <strong>{store.user(dialogRequest.userId)?.name}</strong>
            </p>
            {dialogRequest.type !== "password" && (
              <div className={styles.change}>
                <span className={styles.before}>{dialogRequest.before}</span>
                <ArrowRight size={14} aria-hidden="true" />
                <span className={styles.after}>{dialogRequest.after}</span>
              </div>
            )}
            <p className={styles.reason}>Motivo informado: “{dialogRequest.reason}”</p>
            {dialogRequest.attachment && (
              <AttachmentPreview name={dialogRequest.attachment} sentAt={dialogRequest.createdAt} />
            )}
            <DeliveredReportsNote request={dialogRequest} />
            <p className={styles.hint}>
              {dialogRequest.type === "email"
                ? "Um link de confirmação será enviado ao novo e-mail. O login muda quando o cliente confirmar."
                : dialogRequest.type === "password"
                  ? "Um link de redefinição será enviado ao e-mail cadastrado."
                  : "O cadastro será atualizado imediatamente."}{" "}
              A decisão fica registrada em seu nome.
            </p>
          </ConfirmDialog>
        )}

        {dialog?.kind === "refuse" && dialogRequest && (
          <ConfirmDialog
            key={`refuse-${dialogRequest.id}`}
            title="Recusar pedido"
            confirmLabel="Recusar pedido"
            danger
            reasonLabel="Motivo da recusa"
            onClose={() => setDialog(null)}
            onConfirm={(reason) => {
              store.refuseRequest(dialogRequest.id, reason);
              setDecided((d) => [...d, { id: dialogRequest.id, outcome: "refused" }]);
              toast("Pedido recusado. O cliente verá o motivo.", "warning");
            }}
          >
            <p>
              {REQUEST_TYPE_LABELS[dialogRequest.type]} · <strong>{store.user(dialogRequest.userId)?.name}</strong>
            </p>
            <p className={styles.hint}>O motivo aparece para o cliente na área dele.</p>
          </ConfirmDialog>
        )}
      </DialogPresence>
    </>
  );
}

interface RequestCardProps {
  request: ChangeRequest;
  onApprove: () => void;
  onRefuse: () => void;
  onSimulateConfirmation: () => void;
}

function RequestCard({ request: r, onApprove, onRefuse, onSimulateConfirmation }: RequestCardProps) {
  const store = useDemoStore();
  const user = store.user(r.userId)!;
  const permission = store.permissionForRequest(r);
  const allowed = store.can(permission);
  const hintId = useId();
  const identity = permission === "request.approveIdentity";
  const missingAttachment = identity && !r.attachment;
  const hint =
    missingAttachment && allowed
      ? "Pedido sem documento comprobatório — peça o anexo ao cliente ou recuse"
      : !allowed
        ? identity
          ? "Somente o Admin aprova alteração de identidade"
          : "Seu perfil não aprova pedidos"
        : "";

  return (
    <article className={styles.request} data-request={r.id}>
      <div className={styles.head}>
        <div>
          <h3>
            {REQUEST_TYPE_LABELS[r.type]} · <UserLink store={store} userId={user.id} />
          </h3>
          <span className={styles.meta}>
            {r.id} · solicitado em {formatDate(r.createdAt, true)} pela área do cliente
          </span>
        </div>
        <StatusPill status={REQUEST_STATUS[r.status]} />
      </div>

      <div className={styles.change}>
        {r.type === "password" ? (
          <span className={styles.after}>Redefinição de senha solicitada</span>
        ) : (
          <>
            <span className={styles.before}>{r.before || "—"}</span>
            <ArrowRight size={14} aria-hidden="true" />
            <span className={styles.after}>{r.after}</span>
          </>
        )}
      </div>
      <p className={styles.reason}>Motivo informado: “{r.reason}”</p>
      {r.attachment && <AttachmentPreview name={r.attachment} sentAt={r.createdAt} />}

      <DeliveredReportsNote request={r} />
      {missingAttachment && <Alert tone="red">Pedido sem documento comprobatório — não deve ser aprovado.</Alert>}
      {r.type === "password" && (
        <Alert tone="blue">
          Ninguém da Veridok vê ou define a senha do cliente. Ao aprovar, um link de redefinição é enviado ao e-mail
          cadastrado ({maskEmail(user.email)}).
        </Alert>
      )}
      {r.type === "email" && r.status === "pending" && (
        <Alert tone="blue">
          Ao aprovar, um link de confirmação vai para o <strong>novo</strong> e-mail e um aviso para o e-mail atual. O
          login só muda depois que o cliente confirmar.
        </Alert>
      )}

      {r.decidedBy && (
        <p className={styles.reason}>
          {r.status === "refused" ? "Recusado" : "Aprovado"} por <strong>{r.decidedBy}</strong> em{" "}
          {formatDate(r.decidedAt, true)}
          {r.refusalReason ? ` — motivo: ${r.refusalReason}` : ""}
        </p>
      )}

      <div className={styles.actions}>
        {r.status === "pending" && (
          <>
            {allowed && (
              <>
                <Button
                  size="sm"
                  disabled={missingAttachment}
                  aria-describedby={hint ? hintId : undefined}
                  onClick={onApprove}
                >
                  Aprovar
                </Button>
                <Button size="sm" variant="danger" onClick={onRefuse}>
                  Recusar
                </Button>
              </>
            )}
            {hint && (
              <span id={hintId} className={`${styles.meta} ${styles.lockHint}`}>
                <Lock size={14} aria-hidden="true" />
                {hint}
              </span>
            )}
          </>
        )}
        {r.status === "awaitingConfirmation" && (
          <>
            <Button size="sm" variant="outline" onClick={onSimulateConfirmation}>
              Simular confirmação do cliente
            </Button>
            <span className={styles.meta}>Link enviado para {r.after}</span>
          </>
        )}
        <Button size="sm" variant="outline" href="/client/requests" className={styles.clientLink}>
          Ver na área do cliente ↗
        </Button>
      </div>
    </article>
  );
}

/** Identity changes on a client with issued reports: past reports keep the data they were issued with. */
function DeliveredReportsNote({ request }: { request: ChangeRequest }) {
  const store = useDemoStore();
  const count = store.deliveredCount(request.userId);
  if (store.permissionForRequest(request) !== "request.approveIdentity" || count === 0) return null;
  return (
    <Alert tone="amber">
      <span>
        Este cadastro tem{" "}
        <strong>
          {count} {pluralize(count, "laudo emitido", "laudos emitidos")}
        </strong>
        . A alteração não modifica laudos anteriores: eles continuam com o nome/documento da data de emissão.
      </span>
    </Alert>
  );
}

/** The client's supporting document, opened in place so the decision is made looking at it. */
function AttachmentPreview({ name, sentAt }: { name: string; sentAt: string }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const title = name
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[_-]+/g, " ")
    .replace(/^./, (c) => c.toUpperCase());

  return (
    <div className={styles.attachmentBlock}>
      <button
        type="button"
        className={styles.attachment}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        <Paperclip size={15} aria-hidden="true" />
        <span className={styles.attachmentName}>{name}</span>
        <span className={styles.attachmentAction}>{open ? "Ocultar documento" : "Ver documento"}</span>
      </button>
      {open && (
        <figure id={panelId} className={styles.preview}>
          <div className={styles.sheet} aria-hidden="true">
            <FileText size={18} className={styles.sheetIcon} />
            <p className={styles.sheetTitle}>{title}</p>
            {Array.from({ length: 7 }, (_, i) => (
              <span key={i} className={styles.sheetLine} style={{ width: `${[92, 100, 86, 97, 74, 100, 58][i]}%` }} />
            ))}
            <span className={styles.sheetSignature} />
          </div>
          <figcaption className={styles.previewCaption}>
            Enviado pelo cliente em {formatDate(sentAt, true)}. Pré-visualização ilustrativa: o arquivo é fictício nesta
            demonstração.
          </figcaption>
        </figure>
      )}
    </div>
  );
}
