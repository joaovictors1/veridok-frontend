"use client";

import { Eye } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Funnel } from "@/components/charts";
import { StageAge } from "@/components/shared/stage-age";
import {
  Button,
  CellStack,
  DataTable,
  DialogPresence,
  FilterBar,
  Input,
  PageHeader,
  Panel,
  SegmentedFilter,
  Select,
  StatusPill,
  TableFooter,
  selectOptions,
} from "@/components/ui";
import type { Stage, Turn } from "@/lib/case-flow";
import { STAGE_LABELS, STAGE_TONE, daysInStage, isStalled, stageOfCase, turnOf } from "@/lib/case-flow";
import { SERVICE_LABELS } from "@/lib/constants";
import { normalizeText } from "@/lib/format";
import { serviceLabel } from "@/lib/area-copy";
import { NAV_FORWARD } from "@/lib/view-transitions";
import type { DemoStore } from "@/store/demo-store";
import { useDemoStore } from "@/store/use-demo-store";
import type { CaseRecord } from "@/types/domain";
import { CasePreview } from "../components/case-preview";
import { visibleCases } from "../helpers";
import styles from "./cases-view.module.css";

/** Funnel groups: each legend entry filters the list by these stages. */
const GROUPS: { label: string; stages: Stage[]; tone: "muted" | "amber" | "blue" | "green" }[] = [
  { label: "Triagem", stages: ["triage", "awaitingPayment"], tone: "muted" },
  { label: "Material insuficiente", stages: ["insufficient"], tone: "amber" },
  { label: "Em exame", stages: ["paid", "examination"], tone: "blue" },
  { label: "Entregues", stages: ["delivered"], tone: "green" },
];

/** Whether the case waits on the person looking at the list, given what their profile can do. */
function isMine(store: DemoStore, stage: Stage, turn: Turn): boolean {
  if (store.session.role === "expert") return stage === "examination";
  if (stage === "awaitingPayment" && store.can("finance.operate")) return true;
  return turn === "team" && store.can("case.operate");
}

function turnLabel(store: DemoStore, record: CaseRecord, turn: Turn): string {
  if (turn === "team") return "Atendimento";
  if (turn === "client") return "Cliente";
  if (turn === "expert") return record.expert || "Perito";
  return "—";
}

export function CasesView() {
  const store = useDemoStore();
  const [scope, setScope] = useState<"mine" | "all">("mine");
  const [group, setGroup] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [service, setService] = useState("");
  const [previewId, setPreviewId] = useState<string | null>(null);

  const all = visibleCases(store).map((record) => {
    const stage = stageOfCase(record, store.db.payments);
    const turn = turnOf(stage);
    return { record, stage, turn, mine: isMine(store, stage, turn) };
  });
  const mineCount = all.filter((c) => c.mine).length;
  const term = normalizeText(search);
  const stagesOf = GROUPS.find((g) => g.label === group)?.stages;

  const rows = all
    .filter(({ record, stage, mine }) => {
      const user = store.user(record.userId)!;
      return (
        (scope === "all" || mine) &&
        (!stagesOf || stagesOf.includes(stage)) &&
        (!term || normalizeText(`${record.id} ${user.name} ${user.document}`).includes(term)) &&
        (!service || record.service === service)
      );
    })
    // Stalled first, then the longest wait in the stage; delivered cases last, newest first.
    .sort((a, b) => {
      const doneA = a.stage === "delivered" ? 1 : 0;
      const doneB = b.stage === "delivered" ? 1 : 0;
      if (doneA !== doneB) return doneA - doneB;
      if (doneA) return b.record.sentAt.localeCompare(a.record.sentAt);
      const stall = Number(isStalled(b.record)) - Number(isStalled(a.record));
      return stall || daysInStage(b.record) - daysInStage(a.record);
    });
  const byRecord = new Map(rows.map((r) => [r.record.id, r]));

  const funnel = GROUPS.map((g) => ({
    label: g.label,
    value: all.filter((c) => g.stages.includes(c.stage)).length,
    tone: g.tone,
  }));
  const expert = store.session.role === "expert";

  return (
    <>
      <PageHeader
        title="Casos"
        description="Cada caso com a etapa em que está, de quem é a vez e há quanto tempo espera."
      />
      <Panel title="Casos por etapa" subtitle="Escolha uma etapa para filtrar a lista">
        <Funnel
          label={`Casos por etapa: ${funnel.map((s) => `${s.label} ${s.value}`).join(", ")}`}
          segments={funnel}
          selected={group}
          onSelect={setGroup}
        />
      </Panel>
      <Panel title="Casos" subtitle="Parados primeiro; depois, há mais tempo na etapa." padded={false}>
        <FilterBar>
          <SegmentedFilter
            label="Quais casos mostrar"
            value={scope}
            onChange={setScope}
            options={[
              { key: "mine", label: "Minha vez", count: mineCount },
              { key: "all", label: "Todos", count: all.length },
            ]}
          />
          <Input
            type="search"
            aria-label="Buscar casos"
            placeholder="Buscar por nome, CPF/CNPJ ou nº do caso"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select aria-label="Filtrar por serviço" value={service} onChange={(e) => setService(e.target.value)}>
            {selectOptions([["", "Todos os serviços"], ...Object.entries(SERVICE_LABELS)])}
          </Select>
        </FilterBar>

        {rows.length === 0 && scope === "mine" && !term && !stagesOf && !service ? (
          <div className={styles.none}>
            <p>Nada esperando por você.</p>
            <Button size="sm" variant="outline" onClick={() => setScope("all")}>
              Ver todos os casos
            </Button>
          </div>
        ) : (
          <>
            {/* with no rows the table carries the empty state on every width */}
            <div className={rows.length ? styles.table : undefined}>
              <DataTable<CaseRecord>
                onClearFilters={
                  search || service || group
                    ? () => {
                        setSearch("");
                        setService("");
                        setGroup(null);
                      }
                    : undefined
                }
                caption="Casos"
                rows={rows.map((r) => r.record)}
                rowKey={(c) => c.id}
                columns={[
                  {
                    header: "Caso",
                    wrap: true,
                    minWidth: "12rem",
                    cell: (c) => (
                      <CellStack
                        sub={
                          <>
                            <Link
                              href={`/admin/cases/${c.id}`}
                              transitionTypes={[NAV_FORWARD]}
                              className="mono"
                              aria-label={`Abrir o caso ${c.id}`}
                            >
                              {c.id}
                            </Link>{" "}
                            · {serviceLabel(c.service, c.specialty)}
                          </>
                        }
                      >
                        <span className={styles.clientName}>{store.user(c.userId)?.name}</span>
                      </CellStack>
                    ),
                  },
                  {
                    header: "Etapa",
                    cell: (c) => {
                      const stage = byRecord.get(c.id)!.stage;
                      return (
                        <CellStack sub={<StageAge record={c} compact />}>
                          <StatusPill label={STAGE_LABELS[stage].team} tone={STAGE_TONE[stage]} />
                        </CellStack>
                      );
                    },
                  },
                  { header: "Vez de", cell: (c) => turnLabel(store, c, byRecord.get(c.id)!.turn) },
                  {
                    header: "",
                    cell: (c) => (
                      <span className={styles.rowActions}>
                        <button
                          type="button"
                          className={styles.peek}
                          onClick={() => setPreviewId(c.id)}
                          aria-label={`Prévia do caso ${c.id}`}
                          aria-haspopup="dialog"
                        >
                          <Eye size={15} aria-hidden="true" />
                          Prévia
                        </button>
                      </span>
                    ),
                  },
                ]}
              />
            </div>

            <ul className={styles.list} aria-label="Casos">
              {rows.map(({ record, stage, turn }) => (
                <li key={record.id}>
                  <Link href={`/admin/cases/${record.id}`} transitionTypes={[NAV_FORWARD]} className={styles.item}>
                    <span className={styles.itemTop}>
                      <span className="mono">{record.id}</span>
                      <StageAge record={record} compact />
                    </span>
                    <span className={styles.itemName}>{store.user(record.userId)?.name}</span>
                    <span className={styles.itemStage}>
                      <StatusPill label={STAGE_LABELS[stage].team} tone={STAGE_TONE[stage]} />
                      {turn && <span className={styles.itemTurn}>vez de {turnLabel(store, record, turn)}</span>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
        <TableFooter>
          <span>
            Exibindo {rows.length} de {all.length} casos
          </span>
          <span>{expert ? "Somente casos atribuídos a você" : ""}</span>
        </TableFooter>
      </Panel>
      <DialogPresence>
        {previewId && (
          <CasePreview key={previewId} record={store.caseById(previewId)!} onClose={() => setPreviewId(null)} />
        )}
      </DialogPresence>
    </>
  );
}
