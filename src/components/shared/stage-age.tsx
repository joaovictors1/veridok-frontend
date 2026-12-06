import { STALLED_AFTER, daysInStage, stageSince } from "@/lib/case-flow";
import { formatDate, pluralize } from "@/lib/format";
import type { CaseRecord } from "@/types/domain";
import styles from "./stage-age.module.css";

/** Time in the current stage, in business days; past the limit it says "Parado", never by colour alone. */
export function StageAge({ record, compact = false }: { record: CaseRecord; compact?: boolean }) {
  if (record.status === "delivered") return <span className={styles.age}>—</span>;
  const days = daysInStage(record);
  const title = `Nesta etapa desde ${formatDate(stageSince(record), true)}`;
  if (days >= STALLED_AFTER) {
    return (
      <span className={styles.stalled} title={title}>
        Parado · {days} {compact ? "d.u." : pluralize(days, "dia útil", "dias úteis")}
      </span>
    );
  }
  return (
    <span className={styles.age} title={title}>
      {days === 0
        ? "hoje"
        : `${compact ? "" : "há "}${days} ${compact ? "d.u." : pluralize(days, "dia útil", "dias úteis")}`}
    </span>
  );
}
