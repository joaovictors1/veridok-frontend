import { serviceLabel } from "@/lib/area-copy";
import { stageOfCase } from "@/lib/case-flow";
import { REQUEST_TYPE_LABELS } from "@/lib/constants";
import { formatCurrency } from "@/lib/format";
import type { CommandItem } from "@/lib/command-search";
import type { DemoStore } from "@/store/demo-store";
import { ADMIN_NAV_ITEMS } from "./nav";

/** Pages the current role may open, plus cases, users and reports it may view. */
export function buildAdminCommands(store: DemoStore): CommandItem[] {
  const pages: CommandItem[] = ADMIN_NAV_ITEMS.filter((i) => !i.permission || store.can(i.permission)).map((i) => ({
    id: `page-${i.key}`,
    label: i.label,
    group: "Páginas",
    href: i.href ?? `/admin/${i.key}`,
  }));

  const cases: CommandItem[] = store.can("view.cases")
    ? store.db.cases.map((c) => ({
        id: `case-${c.id}`,
        label: serviceLabel(c.service, c.specialty),
        group: "Casos",
        href: `/admin/cases/${c.id}`,
        keywords: [c.id, store.user(c.userId)?.name ?? "", c.lawsuit],
        hint: c.id,
      }))
    : [];

  const users: CommandItem[] = store.can("view.users")
    ? store.db.users.map((u) => ({
        id: `user-${u.id}`,
        label: u.name,
        group: "Usuários",
        href: `/admin/users/${u.id}`,
        keywords: [u.id, u.email, u.document],
        hint: u.email,
      }))
    : [];

  const reports: CommandItem[] = store.can("view.reports")
    ? store.db.reports.map((r) => ({
        id: `report-${r.id}`,
        label: `Laudo ${r.caseId}`,
        group: "Laudos",
        href: `/admin/reports/${r.id}`,
        keywords: [r.id, r.caseId, r.requester],
        hint: r.id,
      }))
    : [];

  return [...buildAdminActions(store), ...pages, ...cases, ...users, ...reports];
}

/**
 * The next moves this profile can make right now, straight from Ctrl K. Each one asks to confirm inside the
 * palette and lands in the custody or access log like the same button on its page.
 */
export function buildAdminActions(store: DemoStore): CommandItem[] {
  const actions: CommandItem[] = [];
  const name = (userId: string) => store.user(userId)?.name ?? "cliente";

  for (const record of store.db.cases) {
    const stage = stageOfCase(record, store.db.payments);
    const href = `/admin/cases/${record.id}`;
    const keywords = [record.id, name(record.userId)];

    if (stage === "paid" && store.can("case.operate")) {
      const load = (m: { name: string }) =>
        store.db.cases.filter((c) => c.expert === m.name && c.status === "examination").length;
      // the team's experts first (the Admin also holds a license), then whoever has fewer cases in exam
      const expert = store
        .experts(store.areaOfCase(record.id))
        .sort((a, b) => Number(a.role !== "expert") - Number(b.role !== "expert") || load(a) - load(b))[0];
      if (expert) {
        actions.push({
          id: `act-assign-${record.id}`,
          label: `Designar ${expert.name} · ${record.id}`,
          group: "Ações",
          href,
          keywords: [...keywords, "designar", "perito"],
          hint: `${load(expert)} em exame`,
          confirm: `Designar ${expert.name} como perito do caso ${record.id}? Entre os peritos da equipe, é quem tem menos casos em exame agora.`,
          run: () => {
            store.assignExpert(record.id, expert.id);
            return `Caso ${record.id} agora em exame com ${expert.name}.`;
          },
        });
      }
    }
    if (stage === "triage" && store.can("case.operate")) {
      actions.push({
        id: `act-charge-${record.id}`,
        label: `Aceitar e cobrar ${formatCurrency(record.amount)} · ${record.id}`,
        group: "Ações",
        href,
        keywords: [...keywords, "aceitar", "cobrar", "triagem"],
        confirm: `Aceitar a triagem do caso ${record.id} e cobrar ${formatCurrency(record.amount)} de ${name(record.userId)}?`,
        run: () => {
          store.acceptAndCharge(record.id);
          return `Cobrança de ${formatCurrency(record.amount)} emitida para o caso ${record.id}.`;
        },
      });
    }
    if (stage === "awaitingPayment" && store.can("finance.operate")) {
      const payment = store.db.payments.find((p) => p.caseId === record.id && p.status !== "paid");
      if (payment) {
        actions.push({
          id: `act-pay-${payment.id}`,
          label: `Confirmar pagamento de ${formatCurrency(payment.amount)} · ${record.id}`,
          group: "Ações",
          href: "/admin/finance",
          keywords: [...keywords, payment.id, "pagamento", "confirmar"],
          confirm: `Confirmar que ${formatCurrency(payment.amount)} do caso ${record.id} foi creditado? Confirme só depois de ver o valor na conta.`,
          run: () => {
            store.confirmPayment(payment.id);
            return `Pagamento do caso ${record.id} confirmado. Falta designar o perito.`;
          },
        });
      }
    }
  }

  for (const request of store.db.requests) {
    if (request.status !== "pending") continue;
    const permission = store.permissionForRequest(request);
    // identity changes without a supporting document are never approved from a shortcut
    if (!store.can(permission) || (permission === "request.approveIdentity" && !request.attachment)) continue;
    const type = REQUEST_TYPE_LABELS[request.type];
    actions.push({
      id: `act-approve-${request.id}`,
      label: `Aprovar ${type.toLowerCase()} · ${name(request.userId)}`,
      group: "Ações",
      href: "/admin/change-requests/pending",
      keywords: [request.id, name(request.userId), "aprovar", "pedido"],
      hint: request.id,
      confirm: `Aprovar o pedido ${request.id} (${type.toLowerCase()}) de ${name(request.userId)}? ${
        request.before ? `"${request.before}" passa a "${request.after}".` : ""
      }`.trim(),
      run: () => {
        store.approveRequest(request.id);
        return `Pedido ${request.id} aprovado.`;
      },
    });
  }

  return actions;
}
