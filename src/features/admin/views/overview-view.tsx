"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Stagger, StaggerItem } from "@/components/motion";
import { Button, ExamSurface, Panel } from "@/components/ui";
import { FIELDS_REQUIRING_ATTACHMENT, REQUEST_TYPE_LABELS } from "@/lib/constants";
import { stageOfCase, stageSince } from "@/lib/case-flow";
import { businessDaysSince, formatCurrency, formatDate, pluralize, TODAY } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import { visibleCases } from "../helpers";
import styles from "./overview-view.module.css";

type Tone = "red" | "amber" | "blue";

interface QueueItem {
  /** Lower is more serious. Ties are broken by age, oldest first. */
  severity: number;
  tone: Tone;
  kind: string;
  text: string;
  /** When the item started waiting (ISO date or date-time). */
  since: string;
  href: string;
  action: string;
}

/** Waiting time in business days, the same measure the cases list uses to call a case stalled. */
function waitingLabel(since: string): string {
  const days = businessDaysSince(since);
  if (days === 0) return "hoje";
  return `há ${days} ${pluralize(days, "dia útil", "dias úteis")}`;
}

/**
 * The overview is the team's decision queue: what needs someone, most serious first.
 * Trends live where they are decided on (finance, cases, access log), not here.
 */
export function OverviewView() {
  const store = useDemoStore();
  const cases = visibleCases(store);

  const queue: QueueItem[] = [];
  if (store.can("view.custody")) {
    store.divergentFiles().forEach((file) => {
      const incident = store.incidents[file.id];
      queue.push({
        severity: incident ? 2 : 0,
        tone: "red",
        kind: incident ? "Divergência de integridade · incidente registrado" : "Divergência de integridade",
        text: `${file.name} · ${file.caseId}`,
        since: store.checks[file.id].checkedAt,
        href: `/admin/integrity#arquivo-${file.id}`,
        action: incident ? "Acompanhar" : "Resolver",
      });
    });
  }
  if (store.can("view.finance")) {
    store.db.payments
      .filter((p) => p.status === "overdue")
      .forEach((p) =>
        queue.push({
          severity: 1,
          tone: "red",
          kind: "Pagamento em atraso",
          text: `${p.caseId} · ${store.user(p.userId)?.name} · ${formatCurrency(p.amount)}`,
          since: p.date,
          href: "/admin/finance",
          action: "Cobrar",
        }),
      );
  }
  if (store.can("view.requests")) {
    store.db.requests
      .filter((r) => r.status === "pending")
      .forEach((r) => {
        const identity = FIELDS_REQUIRING_ATTACHMENT.includes(r.type);
        queue.push({
          severity: identity ? 2 : 3,
          tone: identity ? "amber" : "blue",
          kind: `Pedido de alteração · ${REQUEST_TYPE_LABELS[r.type]}`,
          text: store.user(r.userId)?.name ?? "Cliente",
          since: r.createdAt,
          href: "/admin/change-requests/pending",
          action: "Analisar",
        });
      });
  }
  // The case flow: what waits on this profile's move, from the same stage logic as the case's action rail.
  cases.forEach((c) => {
    const stage = stageOfCase(c, store.db.payments);
    const client = store.user(c.userId)?.name;
    if (stage === "paid" && store.can("case.operate")) {
      queue.push({
        severity: 2,
        tone: "blue",
        kind: "Caso pago · designar perito",
        text: `${c.id} · ${client}`,
        since: stageSince(c),
        href: `/admin/cases/${c.id}`,
        action: "Designar",
      });
    } else if (stage === "triage" && store.can("case.operate")) {
      queue.push({
        severity: 3,
        tone: "blue",
        kind: "Triagem · aceitar ou pedir complemento",
        text: `${c.id} · ${client}`,
        since: stageSince(c),
        href: `/admin/cases/${c.id}`,
        action: "Triar",
      });
    } else if (stage === "examination" && c.expert === store.session.actor && store.can("report.issue")) {
      queue.push({
        severity: 3,
        tone: "blue",
        kind: "Exame · registrar e emitir laudo",
        text: `${c.id} · ${client}`,
        since: stageSince(c),
        href: `/admin/cases/${c.id}`,
        action: "Abrir caso",
      });
    }
  });
  if (store.can("view.cases")) {
    cases
      .filter((c) => c.status === "insufficient")
      .forEach((c) =>
        queue.push({
          severity: 4,
          tone: "amber",
          kind: "Material insuficiente",
          text: `${c.id} · ${store.user(c.userId)?.name} — aguardando complemento do cliente`,
          since: c.custody.at(-1)?.at ?? c.sentAt,
          href: `/admin/cases/${c.id}`,
          action: "Abrir caso",
        }),
      );
  }
  queue.sort((a, b) => a.severity - b.severity || a.since.localeCompare(b.since));

  const firstName = store.session.actor.split(" ")[0];
  const urgent = queue[0];
  const divergences = queue.filter((q) => q.severity === 0).length;

  return (
    <Stagger>
      <StaggerItem>
        <ExamSurface as="section" className={styles.hero}>
          <div className={styles.heroText}>
            <p className={styles.eyebrow}>Visão geral · {formatDate(TODAY)}</p>
            <h1 className={styles.headline}>
              {queue.length === 0 ? (
                <>
                  Nada esperando <em>decisão.</em>
                </>
              ) : (
                <>
                  {queue.length} {pluralize(queue.length, "decisão espera", "decisões esperam")} por <em>você.</em>
                </>
              )}
            </h1>
            <p className={`${ExamSurface.mutedClass} ${styles.lede}`}>
              Bom dia, {firstName}.{" "}
              {urgent
                ? divergences > 0
                  ? `${divergences} ${pluralize(divergences, "divergência de custódia vem", "divergências de custódia vêm")} primeiro.`
                  : `A mais urgente: ${urgent.kind.toLowerCase()}.`
                : "Quando algo precisar do seu perfil, aparece aqui, do mais grave ao mais leve."}
            </p>
          </div>
          {urgent && (
            <Button variant="light" href={urgent.href}>
              Começar pela mais urgente
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
          )}
        </ExamSurface>
      </StaggerItem>

      <StaggerItem>
        <Panel
          title="Fila de decisões"
          subtitle="Mais grave primeiro; dentro de cada tipo, a que espera há mais tempo."
          padded={false}
        >
          {queue.length === 0 ? (
            <p className={styles.none}>
              Nada pendente para o seu perfil. Casos em andamento estão em <Link href="/admin/cases">Casos</Link>.
            </p>
          ) : (
            <ol className={styles.queue}>
              {queue.map((item, i) => (
                <li key={`${item.kind}-${item.text}-${i}`}>
                  <span className={styles.dot} data-tone={item.tone} aria-hidden="true" />
                  <div className={styles.queueText}>
                    <span className={styles.kind}>{item.kind}</span>
                    <span className={styles.subject}>{item.text}</span>
                  </div>
                  <div className={styles.trail}>
                    <span className={styles.age} title={formatDate(item.since, true)}>
                      {waitingLabel(item.since)}
                    </span>
                    <Button size="sm" variant="outline" href={item.href}>
                      {item.action}
                    </Button>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Panel>
      </StaggerItem>
    </Stagger>
  );
}
