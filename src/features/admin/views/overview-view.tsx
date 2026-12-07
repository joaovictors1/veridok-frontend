"use client";

import { ArrowRight, Receipt, ShieldExclamationPoint, Timer, UserPen } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Stagger, StaggerItem } from "@/components/motion";
import { Button, ExamSurface, Panel } from "@/components/ui";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { FIELDS_REQUIRING_ATTACHMENT, REQUEST_TYPE_LABELS } from "@/lib/constants";
import { stageOfCase, stageSince } from "@/lib/case-flow";
import { businessDaysSince, formatCurrency, formatDate, pluralize, TODAY } from "@/lib/format";
import { useDemoStore } from "@/store/use-demo-store";
import { visibleCases } from "../helpers";
import { overviewCounts, type OverviewCount } from "../overview-counts";
import styles from "./overview-view.module.css";

type Tone = "red" | "amber" | "blue";

const COUNT_ICONS: Record<OverviewCount["key"], ReactNode> = {
  divergent: <ShieldExclamationPoint size={16} />,
  overdue: <Receipt size={16} />,
  stalled: <Timer size={16} />,
  requests: <UserPen size={16} />,
};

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
 * The status strip above it shows counts, not trends: trends live where they are decided on
 * (finance, cases, access log).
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
  // What keeps moving without this profile: the reassurance behind an empty queue.
  const stages = cases.map((c) => stageOfCase(c, store.db.payments));
  const inExam = stages.filter((st) => st === "examination").length;
  const withClient = stages.filter((st) => st === "insufficient" || st === "awaitingPayment").length;
  const visibleIds = new Set(cases.map((c) => c.id));
  const lastReport = store.db.reports
    .filter((r) => visibleIds.has(r.caseId))
    .sort((a, b) => b.issuedAt.localeCompare(a.issuedAt))[0];
  const urgent = queue[0];
  const divergences = queue.filter((q) => q.severity === 0).length;
  const counts = overviewCounts(store);

  return (
    <Stagger>
      <StaggerItem>
        <ExamSurface as="section" className={styles.hero}>
          <div className={styles.heroText}>
            <h1 className={styles.headline}>
              {queue.length === 0 ? (
                <>
                  Bancada <em>limpa.</em>
                </>
              ) : (
                <>
                  {queue.length} {pluralize(queue.length, "decisão espera", "decisões esperam")} por <em>você.</em>
                </>
              )}
            </h1>
            <p className={`${ExamSurface.mutedClass} ${styles.lede}`}>
              Bom dia, {firstName}. <time dateTime={TODAY}>{formatDate(TODAY)}</time>.{" "}
              {urgent
                ? divergences > 0
                  ? `${divergences} ${pluralize(divergences, "divergência de custódia vem", "divergências de custódia vêm")} primeiro.`
                  : `A mais urgente: ${urgent.kind.toLowerCase()}.`
                : inExam + withClient > 0
                  ? `Nada espera decisão sua agora. ${movingLabel(inExam, withClient)} seguem sem você.`
                  : "Nada espera decisão sua agora."}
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

      {counts.length > 0 && (
        <StaggerItem>
          <StatGrid>
            {counts.map((c) => (
              <StatCard key={c.key} value={c.value} label={c.label} href={c.href} tone={c.tone} icon={COUNT_ICONS[c.key]} />
            ))}
          </StatGrid>
        </StaggerItem>
      )}

      <StaggerItem>
        <Panel
          title="Fila de decisões"
          subtitle="Mais grave primeiro; dentro de cada tipo, a que espera há mais tempo."
          padded={false}
        >
          {queue.length === 0 ? (
            <div className={styles.clear}>
              <BenchDrawing />
              <div className={styles.clearText}>
                <p className={styles.clearTitle}>Nenhuma decisão na fila.</p>
                <p>Quando algo precisar do seu perfil, aparece aqui, do mais grave ao mais leve.</p>
                <ul className={styles.clearFacts}>
                  {inExam > 0 && (
                    <li>
                      <Link href="/admin/cases">
                        {inExam} {pluralize(inExam, "caso em exame", "casos em exame")}
                      </Link>
                    </li>
                  )}
                  {withClient > 0 && <li>{withClientLabel(withClient)}</li>}
                  {lastReport && (
                    <li>
                      Último laudo <span className="mono">{lastReport.id}</span>, {formatDate(lastReport.issuedAt)}
                    </li>
                  )}
                </ul>
              </div>
            </div>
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

function movingLabel(inExam: number, withClient: number): string {
  const parts = [];
  if (inExam) parts.push(`${inExam} ${pluralize(inExam, "caso em exame", "casos em exame")}`);
  if (withClient) parts.push(withClientLabel(withClient));
  return parts.join(" e ").replace(/^./, (c) => c.toUpperCase());
}

function withClientLabel(n: number): string {
  return `${n} ${pluralize(n, "caso com o cliente", "casos com os clientes")}`;
}

/** An empty bench: the ruled sheet put away, the lens resting on it. */
function BenchDrawing() {
  return (
    <svg className={styles.bench} viewBox="0 0 168 104" aria-hidden="true">
      <g className={styles.sheet}>
        <rect x="18" y="14" width="104" height="76" rx="4" />
        <path d="M32 34h76M32 46h76M32 58h56M32 70h40" />
      </g>
      <g className={styles.lens}>
        <path d="M120 68l30 22" className={styles.handle} />
        <circle cx="104" cy="56" r="22" className={styles.glass} />
        <path d="M92 46a14 14 0 0 1 10-6" className={styles.glint} />
      </g>
    </svg>
  );
}
