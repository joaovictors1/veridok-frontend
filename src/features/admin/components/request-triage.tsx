"use client";

import { FileText, Lock } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import type { PointerEvent, ReactNode } from "react";
import { useSafeReducedMotion } from "@/components/motion";
import { Alert, Button, EmptyState, StatusPill } from "@/components/ui";
import { REQUEST_TYPE_LABELS } from "@/lib/constants";
import { businessDaysSince, formatDate, maskEmail, pluralize } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import type { ChangeRequest } from "@/types/domain";
import { UserLink } from "../helpers";
import styles from "./request-triage.module.css";

export interface Decision {
  id: string;
  outcome: "approved" | "refused";
}

interface RequestTriageProps {
  /** Pending requests, oldest first: the queue order. */
  queue: ChangeRequest[];
  /** Decisions taken in this session, in order (drives the progress bar). */
  decided: Decision[];
  onApprove: (request: ChangeRequest) => void;
  onRefuse: (request: ChangeRequest) => void;
  /** True while a decision dialog is open: keyboard shortcuts pause. */
  paused: boolean;
  /** Identity notes rendered by the view (laudos already issued for this client). */
  renderNote: (request: ChangeRequest) => ReactNode;
}

/** The part of `after` that differs from `before`, so a one-digit fix is visible at a glance. */
export function diffParts(before: string, after: string) {
  let start = 0;
  while (start < before.length && start < after.length && before[start] === after[start]) start += 1;
  let end = 0;
  while (
    end < before.length - start &&
    end < after.length - start &&
    before[before.length - 1 - end] === after[after.length - 1 - end]
  ) {
    end += 1;
  }
  return {
    prefix: after.slice(0, start),
    changed: after.slice(start, after.length - end),
    suffix: after.slice(after.length - end),
  };
}

/**
 * Pending change requests, one at a time: the focused card carries all the evidence, the next ones wait
 * behind it, and J/K, A and R move through the queue from the keyboard.
 */
export function RequestTriage({ queue, decided, onApprove, onRefuse, paused, renderNote }: RequestTriageProps) {
  const store = useDemoStore();
  const reduce = useSafeReducedMotion();
  // Position in the queue. A decided request leaves the queue, so the same position is the next one.
  const [position, setPosition] = useState(0);
  const index = Math.min(position, Math.max(0, queue.length - 1));
  const current = queue[index];

  const permission = current ? store.permissionForRequest(current) : null;
  const allowed = permission ? store.can(permission) : false;
  const identity = permission === "request.approveIdentity";
  const missingAttachment = identity && !current?.attachment;
  const canApprove = allowed && !missingAttachment;

  useEffect(() => {
    if (paused || !current) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (target && target.closest("input, textarea, select, [contenteditable='true'], [role='dialog']")) return;
      const key = e.key.toLowerCase();
      if (key === "j" || e.key === "ArrowDown") {
        e.preventDefault();
        setPosition(Math.min(queue.length - 1, index + 1));
      } else if (key === "k" || e.key === "ArrowUp") {
        e.preventDefault();
        setPosition(Math.max(0, index - 1));
      } else if (key === "a" && canApprove) {
        e.preventDefault();
        onApprove(current);
      } else if (key === "r" && allowed) {
        e.preventDefault();
        onRefuse(current);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [paused, current, queue, index, canApprove, allowed, onApprove, onRefuse]);

  const total = decided.length + queue.length;
  const approved = decided.filter((d) => d.outcome === "approved").length;

  if (!current) {
    return (
      <div className={styles.done}>
        <EmptyState title="Nenhum pedido esperando decisão.">
          {decided.length > 0
            ? `Fila zerada nesta sessão: ${decided.length} ${pluralize(decided.length, "pedido decidido", "pedidos decididos")}, ${approved} ${pluralize(approved, "aprovado", "aprovados")}.`
            : "Quando um cliente pedir uma alteração de cadastro, ela aparece aqui."}
        </EmptyState>
      </div>
    );
  }

  const user = store.user(current.userId)!;
  const waited = businessDaysSince(current.createdAt);
  const blockedText = !allowed
    ? identity
      ? "Somente o Admin aprova alteração de nome ou CPF/CNPJ."
      : "Seu perfil não decide pedidos de alteração."
    : missingAttachment
      ? "Pedido sem documento comprobatório: não pode ser aprovado. Recuse e peça o anexo."
      : null;
  const diff = current.type === "password" ? null : diffParts(current.before || "", current.after);
  const partial = diff && diff.changed.length > 0 && diff.changed.length < current.after.length * 0.6;
  const upcoming = queue.slice(index + 1, index + 5);

  return (
    <div className={styles.triage}>
      <div className={styles.progress} aria-label={`Pedido ${decided.length + 1} de ${total}`}>
        <span className={styles.bars} aria-hidden="true">
          {decided.map((d) => (
            <i key={d.id} data-state={d.outcome} />
          ))}
          {queue.map((r) => (
            <i key={r.id} data-state={r.id === current.id ? "current" : "todo"} />
          ))}
        </span>
        <span className={styles.progressText}>
          {decided.length + 1} de {total}
          {decided.length > 0 && ` · ${approved} ${pluralize(approved, "aprovado", "aprovados")}`}
        </span>
      </div>

      <div className={styles.layout}>
        <div className={styles.deck}>
          {queue.length - index > 2 && <span className={`${styles.ghost} ${styles.ghostFar}`} aria-hidden="true" />}
          {queue.length - index > 1 && <span className={styles.ghost} aria-hidden="true" />}
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.article
              key={current.id}
              className={styles.card}
              aria-labelledby={`req-${current.id}`}
              initial={reduce ? false : { opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -28, scale: 0.98 }}
              transition={{ duration: reduce ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <header className={styles.cardHead}>
                <div className={styles.cardTitle}>
                  <span className={styles.kicker}>
                    {REQUEST_TYPE_LABELS[current.type]} ·{" "}
                    {waited === 0 ? "hoje" : `há ${waited} ${pluralize(waited, "dia útil", "dias úteis")}`}
                  </span>
                  <h2 id={`req-${current.id}`}>
                    <UserLink store={store} userId={user.id} />
                  </h2>
                  <span className={styles.meta}>
                    {current.id} · pedido em {formatDate(current.createdAt, true).slice(0, 16)}
                  </span>
                </div>
                {identity && <StatusPill label="Identidade" tone="amber" />}
              </header>

              {diff ? (
                <div className={styles.compare}>
                  <div className={styles.before}>
                    <span className={styles.label}>Antes</span>
                    <span className={styles.value}>{current.before || "—"}</span>
                  </div>
                  <div className={styles.after}>
                    <span className={styles.labelAfter}>Depois</span>
                    <span className={styles.value}>
                      {partial ? (
                        <>
                          {diff.prefix}
                          <mark className={styles.changed}>{diff.changed}</mark>
                          {diff.suffix}
                        </>
                      ) : (
                        current.after
                      )}
                    </span>
                  </div>
                </div>
              ) : (
                <p className={styles.passwordNote}>
                  Redefinição de senha. Ninguém da Veridok vê ou define a senha: ao aprovar, um link vai para{" "}
                  {maskEmail(user.email)}.
                </p>
              )}

              <div className={styles.evidence}>
                <div className={styles.evidenceText}>
                  <blockquote className={styles.reason}>“{current.reason}”</blockquote>
                  {renderNote(current)}
                  {current.type === "email" && (
                    <Alert tone="blue">
                      Ao aprovar, um link vai para o <strong>novo</strong> e-mail. O login só muda depois da
                      confirmação.
                    </Alert>
                  )}
                </div>
                {current.attachment && <DocumentLens name={current.attachment} sentAt={current.createdAt} />}
              </div>

              <footer className={styles.bar}>
                <span className={styles.keys} aria-hidden="true">
                  <span>
                    <kbd>J</kbd>
                    <kbd>K</kbd> navegar
                  </span>
                  {canApprove && (
                    <span>
                      <kbd>A</kbd> aprovar
                    </span>
                  )}
                  {allowed && (
                    <span>
                      <kbd>R</kbd> recusar
                    </span>
                  )}
                </span>
                {blockedText && (
                  <p className={styles.blocked}>
                    <Lock size={16} aria-hidden="true" />
                    {blockedText}
                  </p>
                )}
                <div className={styles.buttons}>
                  {allowed && (
                    <Button size="sm" variant="danger" onClick={() => onRefuse(current)}>
                      Recusar
                    </Button>
                  )}
                  {canApprove ? (
                    <Button size="sm" onClick={() => onApprove(current)}>
                      Aprovar e ir para o próximo
                    </Button>
                  ) : (
                    index < queue.length - 1 && (
                      <Button size="sm" variant="outline" onClick={() => setPosition(index + 1)}>
                        Próximo pedido
                      </Button>
                    )
                  )}
                </div>
              </footer>
            </motion.article>
          </AnimatePresence>
        </div>

        <aside className={styles.next} aria-label="Fila de pedidos">
          <h3>{upcoming.length ? "A seguir" : "Último da fila"}</h3>
          <ol>
            {queue.map((r, i) => {
              const days = businessDaysSince(r.createdAt);
              return (
                <li key={r.id}>
                  <button
                    type="button"
                    className={styles.nextItem}
                    aria-current={r.id === current.id ? "true" : undefined}
                    onClick={() => setPosition(i)}
                  >
                    <span className={styles.nextName}>
                      {store.user(r.userId)?.name}
                      <small>{REQUEST_TYPE_LABELS[r.type]}</small>
                    </span>
                    <span className={styles.nextAge}>{days === 0 ? "hoje" : `${days} d.u.`}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>
      </div>
    </div>
  );
}

/** Lens radius in px; the zoom inside it is 2×. */
const LENS = 56;

/**
 * The client's supporting document in the exam frame, with a magnifier that follows the pointer.
 * Illustrative: the file itself is fictitious in this demo.
 */
function DocumentLens({ name, sentAt }: { name: string; sentAt: string }) {
  const [spot, setSpot] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const title = name
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[_-]+/g, " ")
    .replace(/^./, (c) => c.toUpperCase());

  function move(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    setSpot({ x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height });
  }

  const sheet = (
    <div className={styles.sheet}>
      <FileText size={16} className={styles.sheetIcon} />
      <p className={styles.sheetTitle}>{title}</p>
      {[92, 100, 86, 97, 74, 100, 58].map((w, i) => (
        <span key={i} className={styles.sheetLine} style={{ width: `${w}%` }} />
      ))}
      <svg className={styles.sheetSignature} viewBox="0 0 120 30" aria-hidden="true">
        <path d="M4 22c10-14 16-14 18-4s8 8 14-4 10-12 14 0 10 8 18-6 14 4 20 2 14-8 24-6" />
      </svg>
    </div>
  );

  return (
    <figure className={styles.lensFigure}>
      <div className={styles.frame} onPointerMove={move} onPointerLeave={() => setSpot(null)}>
        <span className={styles.frameName}>{name}</span>
        {sheet}
        {spot && (
          <span className={styles.lens} style={{ left: spot.x - LENS, top: spot.y - LENS }} aria-hidden="true">
            <span
              className={styles.lensInner}
              style={{
                width: spot.w,
                height: spot.h,
                transform: `translate(${LENS - spot.x * 2}px, ${LENS - spot.y * 2}px) scale(2)`,
              }}
            >
              <span className={styles.frameName}>{name}</span>
              {sheet}
            </span>
          </span>
        )}
      </div>
      <figcaption className={styles.caption}>
        Enviado em {formatDate(sentAt, true).slice(0, 16)}. Passe o mouse para ampliar. Pré-visualização ilustrativa.
      </figcaption>
    </figure>
  );
}
