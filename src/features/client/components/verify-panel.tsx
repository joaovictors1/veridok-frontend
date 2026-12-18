"use client";

import { FileSearch } from "lucide-react";
import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { formatBytes, formatDate } from "@/lib/format";
import { MAX_FILE_BYTES, sha256Async } from "@/lib/sha256";
import type { HashMatch } from "@/store/demo-store";
import { useDemoStore } from "@/store/use-demo-store";
import styles from "./verify-panel.module.css";

type State =
  | { kind: "idle" }
  | { kind: "busy"; name: string }
  | { kind: "error"; message: string }
  | { kind: "done"; name: string; size: number; hash: string; match: HashMatch };

interface VerifyPanelProps {
  userId: string;
  /** Case page the panel sits on: results from another case say which one. */
  contextCaseId?: string;
}

const TITLES: Record<HashMatch["kind"], string> = {
  currentReport: "Laudo autêntico — versão vigente",
  supersededReport: "Laudo autêntico, mas substituído",
  caseFile: "Arquivo íntegro",
  foreignReport: "Emitido pela Veridok, mas não pertence aos seus casos",
  none: "Não corresponde a nenhum laudo ou arquivo registrado",
};

const TONE: Record<HashMatch["kind"], "green" | "amber" | "gray"> = {
  currentReport: "green",
  supersededReport: "amber",
  caseFile: "green",
  foreignReport: "gray",
  none: "gray",
};

/**
 * The client checks a file against what Veridok registered: the SHA-256 is computed in the browser and compared
 * with every report version and the files of the client's own cases. Nothing is uploaded.
 */
export function VerifyPanel({ userId, contextCaseId }: VerifyPanelProps) {
  const store = useDemoStore();
  const [state, setState] = useState<State>({ kind: "idle" });
  const [dragging, setDragging] = useState(false);
  const seq = useRef(0);

  async function check(file: File | undefined) {
    if (!file) return;
    const mine = ++seq.current;
    if (file.size > MAX_FILE_BYTES) {
      setState({ kind: "error", message: "Arquivos acima de 100 MB não podem ser verificados aqui." });
      return;
    }
    setState({ kind: "busy", name: file.name });
    try {
      const hash = await sha256Async(await file.arrayBuffer());
      if (mine !== seq.current) return;
      setState({ kind: "done", name: file.name, size: file.size, hash, match: store.matchHash(hash, userId) });
    } catch {
      if (mine === seq.current) setState({ kind: "error", message: "Não foi possível ler este arquivo." });
    }
  }

  function onPick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    // Cleared so picking the same file again computes again.
    e.target.value = "";
    void check(file);
  }

  function onDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setDragging(false);
    void check(e.dataTransfer.files?.[0]);
  }

  const inCase = (caseId: string) => (caseId !== contextCaseId ? ` — caso ${caseId}` : "");

  function details(match: HashMatch): string {
    switch (match.kind) {
      case "currentReport":
        return `Laudo ${match.reportId}, versão ${match.version}${inCase(match.caseId)}. Emitido em ${formatDate(match.issuedAt, true)} por ${match.expert}.`;
      case "supersededReport":
        return `Laudo ${match.reportId}, versão ${match.version}${inCase(match.caseId)}. Substituída em ${formatDate(match.supersededAt, true)}; a versão vigente é a ${match.currentVersion}.`;
      case "caseFile":
        return `Idêntico a ${match.name}${inCase(match.caseId)}, recebido em ${formatDate(match.receivedAt, true)}.`;
      case "foreignReport":
        return "O documento consta nos registros da Veridok. Por sigilo, os dados dele não são exibidos.";
      case "none":
        return "O arquivo pode ter sido alterado, ou não foi emitido nem recebido pela Veridok. Confira o hash abaixo.";
    }
  }

  return (
    <div className={styles.panel}>
      <label
        className={`${styles.drop} ${dragging ? styles.dragging : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <FileSearch size={22} aria-hidden="true" />
        <span className={styles.dropText}>
          <strong>Escolher arquivo para verificar</strong>
          <span>ou arraste aqui. O cálculo acontece no seu navegador; nada é enviado.</span>
        </span>
        <input type="file" className={styles.input} onChange={onPick} aria-label="Escolher arquivo para verificar" />
      </label>

      <div role="status" aria-live="polite" className={styles.result}>
        {state.kind === "busy" && <p className={styles.busy}>Calculando… {state.name}</p>}
        {state.kind === "error" && <p className={styles.error}>{state.message}</p>}
        {state.kind === "done" && (
          <div className={`${styles.card} ${styles[TONE[state.match.kind]]}`}>
            <p className={styles.title}>{TITLES[state.match.kind]}</p>
            <p className={styles.details}>{details(state.match)}</p>
            <p className={styles.file}>
              {state.name} · {formatBytes(state.size)}
            </p>
            <p className={styles.hash}>
              <span className={styles.hashLabel}>SHA-256 calculado</span>
              <span className="mono">{state.hash}</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
