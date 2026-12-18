"use client";

import { ShieldAlert, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CountUp, Stagger, StaggerItem, useSafeReducedMotion } from "@/components/motion";
import { HashInk } from "@/components/shared/hash-ink";
import { Button, CellStack, DataTable, ExamSurface, Panel, StatusPill, useSafeAction, useToast } from "@/components/ui";
import { fileTypeLabel } from "@/lib/area-copy";
import { formatDate, pluralize, shortHash } from "@/lib/format";
import { rowsRevealed } from "@/lib/scan";
import { ROUTINE_SWEEP_AT } from "@/store/demo-store";
import { useDemoStore } from "@/store/use-demo-store";
import type { CaseFile } from "@/types/domain";
import styles from "./integrity-view.module.css";

/** Delay between two rows when the scan results are revealed. */
const STEP_MS = 80;
/** Anchor prefix used by deep links such as /admin/integrity#arquivo-<id>. */
const ANCHOR = "arquivo-";

export function IntegrityView() {
  const store = useDemoStore();
  const toast = useToast();
  const safe = useSafeAction();
  const reduce = useSafeReducedMotion();
  const dbFiles = store.db.files;
  const checks = store.checks;
  // Divergent files first, then newest first: the one row that matters is never buried.
  const files = useMemo(
    () =>
      dbFiles.slice().sort((a, b) => {
        const badA = checks[a.id] && !checks[a.id].ok ? 0 : 1;
        const badB = checks[b.id] && !checks[b.id].ok ? 0 : 1;
        return badA - badB || b.receivedAt.localeCompare(a.receivedAt);
      }),
    [dbFiles, checks],
  );
  const indexById = useMemo(() => new Map(files.map((f, i) => [f.id, i])), [files]);
  const toastTimer = useRef<number | null>(null);
  const running = Object.keys(store.verifying).length > 0;
  const divergent = store.divergentFiles();

  // Row-by-row reveal of the latest scan: `revealStart` is when results arrived.
  const [revealStart, setRevealStart] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(files.length);
  // File targeted by a deep link (#arquivo-<id>), highlighted until another one is picked.
  const [focused, setFocused] = useState<string | null>(null);
  // After a manual scan, each row's hash is written in as it is read; a clean scan seals the last-check metric.
  const [inked, setInked] = useState(false);
  const [sealed, setSealed] = useState(false);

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

  useEffect(() => {
    const read = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      if (!hash.startsWith(ANCHOR)) return;
      const id = hash.slice(ANCHOR.length);
      setFocused(id);
      requestAnimationFrame(() =>
        document
          .getElementById(`${ANCHOR}${id}`)
          ?.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" }),
      );
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [reduce]);

  useEffect(
    () => () => {
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  const revealing = revealStart !== null;
  const shown = (index: number) => !revealing || index < revealed;
  const diverging = files.filter((f, i) => checks[f.id] && !checks[f.id].ok && shown(i)).length;
  const lastCheck = store.lastCheckAt();
  const routine = lastCheck === ROUTINE_SWEEP_AT;

  async function verifyAll() {
    setSealed(false);
    setInked(true);
    const results = await store.verifyFiles(files.map((f) => f.id));
    setRevealed(0);
    setRevealStart(performance.now());
    const bad = files.filter((_, i) => !results[i].ok);
    const wait = reduce ? 0 : files.length * STEP_MS;
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => {
      toastTimer.current = null;
      if (bad.length === 1) toast(`Divergência em ${bad[0].name} (${bad[0].caseId}).`, "error");
      else if (bad.length > 1) toast(`Divergência em ${bad.length} arquivos. Veja a lista no topo.`, "error");
      else {
        setSealed(true);
        toast(`Leitura concluída: os ${files.length} arquivos conferem com o hash do recebimento.`);
      }
    }, wait);
  }

  function registerIncident(file: CaseFile) {
    safe(() => {
      store.registerIncident(file.id);
      toast(`Incidente registrado na custódia do caso ${file.caseId}.`);
    });
  }

  const busy = running || revealing;

  return (
    <Stagger>
      <StaggerItem>
        <ExamSurface as="section" className={`${styles.hero} ${busy ? styles.scanning : ""}`}>
          <div className={styles.heroHead}>
            <div>
              <h1 className={styles.title}>Integridade de arquivos</h1>
              <p className={`${ExamSurface.mutedClass} ${styles.lede}`}>
                Todos os arquivos recebidos e laudos emitidos, com o hash SHA-256 registrado no momento do recebimento.
                A verificação recalcula cada hash e compara com o registro.
              </p>
            </div>
            <Button variant="light" onClick={verifyAll} busy={busy}>
              <ShieldCheck size={16} aria-hidden="true" />
              {running ? "Recalculando…" : revealing ? "Conferindo…" : "Verificar agora"}
            </Button>
          </div>

          <div className={styles.metrics}>
            <Metric value={files.length} label="arquivos sob custódia" />
            <Metric
              value={diverging}
              label={pluralize(diverging, "divergência", "divergências")}
              alert={diverging > 0}
            />
            <div className={`${styles.metric} ${sealed ? styles.metricSealed : ""}`}>
              <span className={styles.metricValue}>
                {lastCheck ? formatDate(lastCheck, true).slice(11, 16) : "—"}
                {sealed && <ShieldCheck className={styles.sealedIcon} size={22} aria-hidden="true" />}
              </span>
              <span className={styles.metricLabel}>
                {lastCheck
                  ? `última verificação · ${routine ? "rotina automática (ilustrativa)" : "manual"}${sealed ? " · tudo confere" : ""}`
                  : "nenhuma verificação registrada"}
              </span>
            </div>
          </div>
          <span className={styles.scanLine} aria-hidden="true" />
        </ExamSurface>
      </StaggerItem>

      {divergent.length > 0 && (
        <StaggerItem>
          <Panel
            title={pluralize(divergent.length, "Divergência a resolver", "Divergências a resolver")}
            subtitle="O hash atual não corresponde ao registrado no recebimento. O original fica preservado; registre o incidente e avise o perito do caso."
            className={styles.divergentPanel}
          >
            <ul className={styles.divergentList}>
              {divergent.map((file, i) => {
                const check = checks[file.id];
                const incident = store.incidents[file.id];
                return (
                  <li key={file.id} className={styles.divergent}>
                    <ShieldAlert className={styles.divergentIcon} size={20} aria-hidden="true" />
                    <div className={styles.divergentText}>
                      <strong>
                        <a href={`#${ANCHOR}${file.id}`} className={styles.divergentName}>
                          {file.name}
                        </a>
                      </strong>
                      <span className={styles.divergentMeta}>
                        Caso <Link href={`/admin/cases/${file.caseId}`}>{file.caseId}</Link> ·{" "}
                        {fileTypeLabel(file.type, store.areaOfCase(file.caseId))} · recebido em{" "}
                        {formatDate(file.receivedAt, true)}
                      </span>
                      <dl className={styles.hashes}>
                        <dt>Registrado</dt>
                        <dd>{shortHash(check.registeredHash)}</dd>
                        <dt>Atual</dt>
                        <dd className={styles.hashBad}>{shortHash(check.currentHash)}</dd>
                      </dl>
                    </div>
                    <div className={styles.divergentActions}>
                      {incident ? (
                        <StatusPill
                          label={`Incidente registrado · ${formatDate(incident, true).slice(11, 16)}`}
                          tone="red"
                        />
                      ) : (
                        <Button
                          size="sm"
                          variant={i === 0 ? "primary" : "outline"}
                          onClick={() => registerIncident(file)}
                        >
                          Registrar incidente
                        </Button>
                      )}
                      <Button size="sm" variant="outline" href={`/admin/cases/${file.caseId}`}>
                        Abrir caso
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </StaggerItem>
      )}

      <StaggerItem>
        <Panel padded={false}>
          <DataTable<CaseFile>
            caption="Arquivos sob custódia"
            rows={files}
            rowKey={(f) => f.id}
            rowAttributes={(f) => {
              const bad = checks[f.id] && !checks[f.id].ok;
              const classes = [styles.row, bad ? styles.rowBad : "", focused === f.id ? styles.rowFocused : ""];
              return { id: `${ANCHOR}${f.id}`, className: classes.filter(Boolean).join(" ") };
            }}
            columns={[
              {
                header: "Arquivo",
                wrap: true,
                minWidth: "12rem",
                cell: (f) => (
                  <CellStack
                    sub={
                      <>
                        <Link className="mono" href={`/admin/cases/${f.caseId}`}>
                          {f.caseId}
                        </Link>{" "}
                        · {fileTypeLabel(f.type, store.areaOfCase(f.caseId))}
                      </>
                    }
                  >
                    <span className={styles.file}>{f.name}</span>
                  </CellStack>
                ),
              },
              {
                header: "SHA-256 no recebimento",
                cell: (f) => {
                  const index = indexById.get(f.id) ?? -1;
                  const read = inked && (!revealing || index < revealed);
                  return (
                    <CellStack sub={<span className="mono">{formatDate(f.receivedAt, true)}</span>}>
                      <HashInk value={shortHash(f.sha256)} group={0} play={read} className={styles.hash} />
                    </CellStack>
                  );
                },
              },
              {
                header: "Última verificação",
                cell: (f) => {
                  const index = indexById.get(f.id) ?? -1;
                  const check = checks[f.id];
                  if (store.verifying[f.id] || (revealing && index >= revealed)) {
                    return (
                      <span className={styles.pending}>
                        <span className={styles.bar} aria-hidden="true" />
                        Conferindo…
                      </span>
                    );
                  }
                  if (!check) return <span className={styles.never}>Aguardando verificação</span>;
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
    <div className={`${styles.metric} ${alert ? styles.metricAlert : ""}`}>
      <span className={styles.metricValue}>
        <CountUp value={value} duration={600} />
      </span>
      <span className={styles.metricLabel}>{label}</span>
    </div>
  );
}
