"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ChangeEvent } from "react";
import { MAX_FILE_BYTES, canHash, diffMask, formatBytes, sha256Hex } from "../lib/integrity";
import { RevealLines } from "./reveal-lines";
import shared from "./shared.module.css";
import styles from "./integrity-bench.module.css";

/** A fictitious receipt: change one character and its whole SHA-256 changes. */
const SAMPLE =
  "Recibo. Declaro que recebi de Ana Souza a quantia de R$ 12.500,00 (doze mil e quinhentos reais), referente à venda do veículo. Aracaju, 3 de março de 2025.";

const noop = () => () => {};

type FileResult = { name: string; size: number; hash: string } | { error: string };

/**
 * "Mude uma vírgula": the digital-forensics bench. The visitor edits a receipt and watches its SHA-256
 * change entirely, or hashes a file of their own, all in the browser. It is the same integrity record
 * the client area keeps for every document sent.
 */
export function IntegrityBench() {
  const uid = useId();
  // Server render assumes support; the browser answers for itself (no hydration mismatch on http pages).
  const supported = useSyncExternalStore(noop, canHash, () => true);
  const [text, setText] = useState(SAMPLE);
  const [original, setOriginal] = useState<string | null>(null);
  const [current, setCurrent] = useState<string | null>(null);
  const [file, setFile] = useState<FileResult | null>(null);
  /** Only the latest request may write its result: an older digest that resolves late is dropped. */
  const textSeq = useRef(0);
  const fileSeq = useRef(0);

  useEffect(() => {
    if (!supported) return;
    let live = true;
    sha256Hex(SAMPLE).then((h) => live && setOriginal(h));
    return () => {
      live = false;
    };
  }, [supported]);

  useEffect(() => {
    if (!supported) return;
    const seq = ++textSeq.current;
    sha256Hex(text).then((h) => {
      if (seq === textSeq.current) setCurrent(h);
    });
  }, [text, supported]);

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0];
    const seq = ++fileSeq.current;
    if (!picked) return setFile(null);
    if (picked.size > MAX_FILE_BYTES)
      return setFile({ error: "Arquivo acima de 100 MB. Para arquivos grandes, use a área do cliente." });
    try {
      const hash = await sha256Hex(await picked.arrayBuffer());
      if (seq === fileSeq.current) setFile({ name: picked.name, size: picked.size, hash });
    } catch {
      if (seq === fileSeq.current) setFile({ error: "Não foi possível ler este arquivo." });
    }
  }

  const mask = original && current ? diffMask(original, current) : [];
  const changed = mask.filter(Boolean).length;

  return (
    <section id="integridade" className={`${shared.section} ${styles.section}`} aria-labelledby="integrity-title">
      <div className={`${shared.container} ${styles.grid}`}>
        <div className={styles.text}>
          <RevealLines id="integrity-title" className={shared.title}>
            Mude uma vírgula. O arquivo vira outro.
          </RevealLines>
          <p className={`${shared.lead} ${styles.lead}`}>
            A forense digital começa pela integridade. Cada arquivo tem uma impressão matemática, o hash SHA-256: mude
            uma letra do recibo abaixo e veja a impressão inteira mudar. É o mesmo registro que a Veridok guarda de cada
            documento enviado.
          </p>
        </div>

        <div className={styles.bench}>
          <div className={styles.field}>
            <div className={styles.fieldHead}>
              <label htmlFor={`${uid}-text`}>Recibo (texto de exemplo)</label>
              <button type="button" className={styles.reset} onClick={() => setText(SAMPLE)} disabled={text === SAMPLE}>
                <RotateCcw size={14} aria-hidden="true" /> Restaurar original
              </button>
            </div>
            <textarea
              id={`${uid}-text`}
              className={styles.textarea}
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={5}
              spellCheck={false}
            />
          </div>

          {supported ? (
            <div className={styles.result}>
              <dl className={styles.hashes}>
                <div>
                  <dt>Hash do original</dt>
                  <dd className={styles.hash}>{original ?? "…"}</dd>
                </div>
                <div>
                  <dt>Hash atual</dt>
                  <dd className={styles.hash} data-testid="integrity-current">
                    {current
                      ? Array.from(current, (ch, i) =>
                          mask[i] ? <mark key={i}>{ch}</mark> : <span key={i}>{ch}</span>,
                        )
                      : "…"}
                  </dd>
                </div>
              </dl>
              <p
                className={styles.status}
                data-changed={changed > 0 ? "" : undefined}
                aria-live="polite"
                data-testid="integrity-status"
              >
                {original && current
                  ? changed === 0
                    ? "Idêntico ao original"
                    : `${changed} de 64 caracteres mudaram`
                  : ""}
              </p>
            </div>
          ) : (
            <p className={styles.unsupported}>Este navegador não permite calcular o hash nesta página.</p>
          )}

          {supported && (
            <div className={styles.file}>
              <label htmlFor={`${uid}-file`} className={styles.fileLabel}>
                Calcular o hash de um arquivo seu
              </label>
              <input id={`${uid}-file`} type="file" className={styles.fileInput} onChange={onFile} />
              <p className={styles.note}>O cálculo acontece no seu navegador. O arquivo não é enviado.</p>
              {file &&
                ("error" in file ? (
                  <p className={styles.fileError} role="alert">
                    {file.error}
                  </p>
                ) : (
                  <p className={styles.fileResult}>
                    <span>
                      {file.name} · {formatBytes(file.size)}
                    </span>
                    <code className={styles.hash}>{file.hash}</code>
                  </p>
                ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
