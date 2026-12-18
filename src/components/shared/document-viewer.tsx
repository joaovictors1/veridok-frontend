"use client";

import { Copy, FileText, ImageIcon, Minus, Plus, ShieldAlert, ShieldCheck } from "lucide-react";
import { useState } from "react";
import type { PointerEvent } from "react";
import { useToast } from "@/components/ui";
import { SIGNATURE_A, SIGNATURE_B } from "@/features/landing/lib/strokes";
import { fileTypeLabel } from "@/lib/area-copy";
import type { AreaKey } from "@/lib/areas";
import { formatDate } from "@/lib/format";
import { pageLines } from "@/lib/page-lines";
import type { CaseFile } from "@/types/domain";
import styles from "./document-viewer.module.css";

const ZOOMS = [1, 2, 3.5] as const;

/**
 * "Lab bench" view of a case's files: a large page preview with zoom that follows the pointer, and the
 * integrity seal beside it (registered vs. current SHA-256, received date). The page is a generated
 * preview — the demo has no real files.
 */
export function DocumentViewer({ files, area = "documentos" }: { files: CaseFile[]; area?: AreaKey }) {
  const toast = useToast();
  const [selectedId, setSelectedId] = useState(files[0]?.id);
  const [zoomIndex, setZoomIndex] = useState(0);
  const [origin, setOrigin] = useState({ x: 70, y: 84 });
  const file = files.find((f) => f.id === selectedId) ?? files[0];
  if (!file) return null;

  const zoom = ZOOMS[zoomIndex];
  const intact = file.sha256 === file.currentHash;
  const isImage = /\.(jpe?g|png|webp)$/i.test(file.name);
  const lines = pageLines(file.name, 18);
  const signature = file.name.length % 2 ? SIGNATURE_A : SIGNATURE_B;

  function follow(e: PointerEvent<HTMLDivElement>) {
    if (zoom === 1) return;
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  }

  async function copyHash() {
    try {
      await navigator.clipboard.writeText(file.sha256);
      toast("Hash SHA-256 copiado.");
    } catch {
      toast("Não foi possível copiar o hash.", "warning");
    }
  }

  return (
    <div className={styles.viewer}>
      <ul className={styles.list} aria-label="Arquivos do caso">
        {files.map((f) => {
          const on = f.id === file.id;
          return (
            <li key={f.id}>
              <button
                type="button"
                className={`${styles.item} ${on ? styles.itemOn : ""}`}
                aria-pressed={on}
                onClick={() => {
                  setSelectedId(f.id);
                  setZoomIndex(0);
                }}
              >
                {/\.(jpe?g|png|webp)$/i.test(f.name) ? <ImageIcon size={15} /> : <FileText size={15} />}
                <span className={styles.itemName}>{f.name}</span>
                <span className={f.sha256 === f.currentHash ? styles.dotOk : styles.dotBad} aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>

      <div className={styles.bench}>
        <div className={styles.toolbar}>
          <span className={styles.toolbarName}>{file.name}</span>
          <div className={styles.zoomControls}>
            <button
              type="button"
              onClick={() => setZoomIndex((z) => Math.max(z - 1, 0))}
              disabled={zoomIndex === 0}
              aria-label="Reduzir zoom"
            >
              <Minus size={14} />
            </button>
            <span aria-live="polite">{zoom}×</span>
            <button
              type="button"
              onClick={() => setZoomIndex((z) => Math.min(z + 1, ZOOMS.length - 1))}
              disabled={zoomIndex === ZOOMS.length - 1}
              aria-label="Ampliar zoom"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>
        <div
          className={`${styles.stage} ${zoom > 1 ? styles.zoomed : ""}`}
          onPointerMove={follow}
          onClick={() => setZoomIndex((z) => (z + 1) % ZOOMS.length)}
          role="img"
          aria-label={`Pré-visualização de ${file.name}, zoom ${zoom}×`}
        >
          <div
            className={styles.page}
            style={{ transform: `scale(${zoom})`, transformOrigin: `${origin.x}% ${origin.y}%` }}
          >
            {isImage ? (
              <div className={styles.photoPage}>
                <svg viewBox="0 0 460 260" className={styles.sig}>
                  <path d={signature.main} />
                  <path d={signature.flourish} />
                </svg>
              </div>
            ) : (
              <>
                <span className={styles.heading} />
                <span className={styles.headingShort} />
                {lines.map((w, i) => (
                  <span key={i} className={styles.line} style={{ width: `${w * 100}%` }} />
                ))}
                <svg viewBox="0 0 460 260" className={styles.sig}>
                  <path d={signature.main} />
                  <path d={signature.flourish} />
                </svg>
                <span className={styles.sigLine} />
              </>
            )}
          </div>
          <span className={styles.hint}>
            {zoom === 1 ? "Clique para ampliar" : "Mova para examinar · clique para alternar"}
          </span>
        </div>
      </div>

      <aside className={styles.seal} aria-label="Selo de integridade">
        <div className={`${styles.sealBadge} ${intact ? styles.sealOk : styles.sealBad}`}>
          {intact ? <ShieldCheck size={30} strokeWidth={1.5} /> : <ShieldAlert size={30} strokeWidth={1.5} />}
          <div>
            <strong>{intact ? "Íntegro" : "Divergente"}</strong>
            <span>{intact ? "Idêntico ao recebido" : "Hash atual difere do registrado"}</span>
          </div>
        </div>
        <dl className={styles.facts}>
          <div>
            <dt>Recebido em</dt>
            <dd>{formatDate(file.receivedAt, true)}</dd>
          </div>
          <div>
            <dt>Tipo</dt>
            <dd>{fileTypeLabel(file.type, area)}</dd>
          </div>
          <div>
            <dt>Tamanho</dt>
            <dd>{file.size}</dd>
          </div>
          <div>
            <dt>SHA-256 registrado</dt>
            <dd className={styles.hash}>{file.sha256}</dd>
          </div>
          {!intact && (
            <div>
              <dt>SHA-256 atual</dt>
              <dd className={`${styles.hash} ${styles.hashBad}`}>{file.currentHash}</dd>
            </div>
          )}
        </dl>
        <button type="button" className={styles.copy} onClick={copyHash}>
          <Copy size={14} aria-hidden="true" /> Copiar hash
        </button>
      </aside>
    </div>
  );
}
