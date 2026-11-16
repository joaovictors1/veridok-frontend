import { CASE_STAGES, stageOf } from "@/lib/client-case";
import type { CaseRecord } from "@/types/domain";
import styles from "./case-track.module.css";

export function CaseTrack({ record }: { record: CaseRecord }) {
  const stage = stageOf(record);
  const delivered = record.status === "delivered";
  const stopped = record.status === "insufficient";
  const currentLabel = delivered ? "Concluído" : CASE_STAGES[stage - 1];

  return (
    <div className={styles.track}>
      <ol className={styles.nodes} aria-label="Etapas do caso">
        {CASE_STAGES.map((label, i) => {
          const n = i + 1;
          const done = n < stage;
          const current = n === stage && !stopped && !delivered;
          const halted = n === stage && stopped;
          const state = done ? "done" : current ? "current" : halted ? "halted" : "todo";
          const stateText = { done: "concluída", current: "em andamento", halted: "com pendência", todo: "a fazer" }[state];
          return (
            <li key={label} className={`${styles.step} ${styles[state]}`}>
              <span className={styles.node} aria-hidden="true">
                {done ? "✓" : halted ? "!" : n}
              </span>
              <span className={styles.label}>{label}</span>
              <span className="sr-only">
                {label}: {stateText}
              </span>
            </li>
          );
        })}
      </ol>
      <p className={styles.summary}>
        {delivered ? "Todas as etapas concluídas" : `Etapa ${stage} de ${CASE_STAGES.length} — ${currentLabel}`}
        {stopped ? " · aguardando seu complemento" : ""}
      </p>
    </div>
  );
}
