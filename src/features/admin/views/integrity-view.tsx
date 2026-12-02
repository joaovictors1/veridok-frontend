"use client";

import { ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CountUp, Stagger, StaggerItem, useSafeReducedMotion } from "@/components/motion";
import { Button, DataTable, ExamSurface, Panel, StatusPill, useToast } from "@/components/ui";
import { FILE_TYPE_LABELS } from "@/lib/constants";
import { formatDate, shortHash } from "@/lib/format";
import { rowsRevealed } from "@/lib/scan";
import { useDemoStore } from "@/store/use-demo-store";
import type { CaseFile } from "@/types/domain";
import styles from "./integrity-view.module.css";

/** Delay between two rows when the scan results are revealed. */
const STEP_MS = 80;

export function IntegrityView() {
  const store = useDemoStore();
  const toast = useToast();
  const reduce = useSafeReducedMotion();
  const dbFiles = store.db.files;
  const files = useMemo(() => dbFiles.slice().sort((a, b) => b.receivedAt.localeCompare(a.receivedAt)), [dbFiles]);
  const indexById = useMemo(() => new Map(files.map((f, i) => [f.id, i])), [files]);
  const toastTimer = useRef<number | null>(null);
  const running = Object.keys(store.verifying).length > 0;

  // Row-by-row reveal of the latest scan: `revealStart` is when results arrived.
  const [revealStart, setRevealStart] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(files.length);

  useEffect(() => {
    if (revealStart === null) return;
    let frame = 0;
    const tick = () => {
      const n = rowsRevealed(performance.now() - revealStart, files.length, reduce ? 0 : STEP_MS);
      setRevealed(n);
      if (n < files.length) frame = requestAnimationFrame(tick);
      else setRevealStart(null);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [revealStart, files.length, reduce]);

  useEffect(
    () => () => {
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  const revealing = revealStart !== null;
  const shown = (index: number) => !revealing || index < revealed;
  const verified = files.filter((f, i) => store.checks[f.id] && shown(i)).length;
  const diverging = files.filter((f, i) => store.checks[f.id] && !store.checks[f.id].ok && shown(i)).length;

  async function verifyAll() {
    const results = await store.verifyFiles(files.map((f) => f.id));
    setRevealed(0);
    setRevealStart(performance.now());
    const bad = results.filter((r) => !r.ok).length;
    const wait = reduce ? 0 : files.length * STEP_MS;
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => {
      toastTimer.current = null;
      if (bad) toast(`${bad} arquivo(s) com divergência.`, "error");
      else toast("Todos os arquivos íntegros.");
    }, wait);
  }

  const busy = running || revealing;

  return (
    <Stagger>
      <StaggerItem>
        <ExamSurface as="section" className={`${styles.hero} ${busy ? styles.scanning : ""}`}>
          <div className={styles.heroHead}>
            <div>
              <p className={styles.eyebrow}>Cadeia de custódia</p>
              <h1 className={styles.title}>Integridade de arquivos</h1>
              <p className={`${ExamSurface.mutedClass} ${styles.lede}`}>
                Todos os arquivos recebidos e laudos emitidos, com o hash SHA-256 registrado no momento do recebimento.
                A verificação recalcula cada hash e compara com o registro.
              </p>
            </div>
            <Button variant="light" onClick={verifyAll} disabled={busy}>
              <ShieldCheck size={16} aria-hidden="true" />
              {running ? "Recalculando…" : revealing ? "Conferindo…" : "Verificar todos"}
            </Button>
          </div>

          <div className={styles.metrics}>
            <Metric value={files.length} label="arquivos sob custódia" />
            <Metric value={verified} label="verificados nesta sessão" />
            <Metric value={diverging} label="divergências" alert={diverging > 0} />
          </div>
          <span className={styles.scanLine} aria-hidden="true" />
        </ExamSurface>
      </StaggerItem>

      <StaggerItem>
        <Panel padded={false}>
          <DataTable<CaseFile>
            caption="Arquivos sob custódia"
            rows={files}
            rowKey={(f) => f.id}
            columns={[
              { header: "Arquivo", cell: (f) => <span className={styles.file}>{f.name}</span> },
              { header: "Caso", cell: (f) => <span className="mono">{f.caseId}</span> },
              { header: "Tipo", cell: (f) => FILE_TYPE_LABELS[f.type] },
              {
                header: "Recebido em",
                cell: (f) => <span className="mono">{formatDate(f.receivedAt, true)}</span>,
              },
              {
                header: "SHA-256",
                cell: (f) => {
                  const index = indexById.get(f.id) ?? -1;
                  const fresh = revealing && index === revealed - 1;
                  return (
                    <span className={`${styles.hash} ${fresh ? styles.hashFresh : ""}`}>{shortHash(f.sha256)}</span>
                  );
                },
              },
              {
                header: "Última verificação",
                cell: (f) => {
                  const index = indexById.get(f.id) ?? -1;
                  const check = store.checks[f.id];
                  if (store.verifying[f.id] || (revealing && index >= revealed)) {
                    return (
                      <span className={styles.pending}>
                        <span className={styles.bar} aria-hidden="true" />
                        Conferindo…
                      </span>
                    );
                  }
                  if (!check) return <span className={styles.never}>—</span>;
                  const time = formatDate(check.checkedAt, true).slice(11);
                  return (
                    <span className={styles.result}>
                      {check.ok ? (
                        <StatusPill label={`Íntegro · ${time}`} tone="green" />
                      ) : (
                        <StatusPill label={`Divergente · ${time}`} tone="red" />
                      )}
                    </span>
                  );
                },
              },
            ]}
          />
        </Panel>
      </StaggerItem>
    </Stagger>
  );
}

function Metric({ value, label, alert }: { value: number; label: string; alert?: boolean }) {
  return (
    <div className={`${ExamSurface.panelClass} ${styles.metric} ${alert ? styles.metricAlert : ""}`}>
      <span className={styles.metricValue}>
        <CountUp value={value} duration={600} />
      </span>
      <span className={styles.metricLabel}>{label}</span>
    </div>
  );
}
