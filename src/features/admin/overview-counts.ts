import { isStalled } from "@/lib/case-flow";
import type { DemoStore } from "@/store/demo-store";
import { visibleCases } from "./helpers";

export interface OverviewCount {
  key: "divergent" | "overdue" | "stalled" | "requests";
  label: string;
  value: number;
  href: string;
  tone: "red" | "amber" | "blue";
}

/** Counts that feed decisions, for the profile's own permissions. Zeroes and hidden areas are left out. */
export function overviewCounts(store: DemoStore): OverviewCount[] {
  const counts: OverviewCount[] = [];
  if (store.can("view.custody")) {
    counts.push({
      key: "divergent",
      label: "Divergências de integridade",
      value: store.divergentFiles().filter((f) => !store.incidents[f.id]).length,
      href: "/admin/integrity",
      tone: "red",
    });
  }
  if (store.can("view.finance")) {
    counts.push({
      key: "overdue",
      label: "Pagamentos em atraso",
      value: store.db.payments.filter((p) => p.status === "overdue").length,
      href: "/admin/finance",
      tone: "red",
    });
  }
  if (store.can("view.cases")) {
    counts.push({
      key: "stalled",
      label: "Casos parados",
      value: visibleCases(store).filter((c) => isStalled(c)).length,
      href: "/admin/cases",
      tone: "amber",
    });
  }
  if (store.can("view.requests")) {
    counts.push({
      key: "requests",
      label: "Pedidos de alteração",
      value: store.db.requests.filter((r) => r.status === "pending").length,
      href: "/admin/change-requests/pending",
      tone: "blue",
    });
  }
  return counts.filter((c) => c.value > 0);
}
