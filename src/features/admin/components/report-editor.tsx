"use client";

import { Plus, X } from "lucide-react";
import { useState } from "react";
import { draftContent } from "@/data/report-drafts";
import {
  Button,
  ConfirmDialog,
  DialogPresence,
  FormField,
  Input,
  Select,
  Sheet,
  Textarea,
  selectOptions,
} from "@/components/ui";
import { conclusionLabel, coverLabels, documentTitle } from "@/lib/area-copy";
import { areaOf, type SpecialtyKey } from "@/lib/areas";
import { diffReport, type ReportDraft } from "@/lib/report-diff";
import { DEGREE_LABELS } from "@/lib/report-document";
import type { ReportConclusion, ReportContent, ReportDegree, ServiceKey } from "@/types/domain";
import styles from "./report-editor.module.css";

export interface ReportEditorValue extends ReportDraft {
  justification?: string;
}

interface ReportEditorProps {
  mode: "issue" | "review";
  service: ServiceKey;
  specialty: SpecialtyKey;
  initial: ReportDraft;
  onSubmit: (value: ReportEditorValue) => void;
  onCancel: () => void;
  /** Short line above the title, e.g. "L-2026-020 · versão 1". */
  kicker?: string;
}

const MIN_JUSTIFICATION = 15;
const CONCLUSIONS: ReportConclusion[] = ["positive", "negative", "inconclusive"];
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * One form for issuing a report and for reviewing it: the cover blocks (result, headline, summary, degree or key
 * figures, three highlights) and one text box per section of the area's template. A review needs a change and a
 * justification; the store turns it into a new version and keeps the previous one.
 */
export function ReportEditor({ mode, service, specialty, initial, onSubmit, onCancel, kicker }: ReportEditorProps) {
  const area = areaOf(specialty);
  const labels = coverLabels(specialty);
  const [conclusion, setConclusion] = useState<ReportConclusion>(initial.conclusion);
  const [content, setContent] = useState<ReportContent>(initial.content);
  const [justification, setJustification] = useState("");
  const [acknowledged, setAcknowledged] = useState(false);
  const [confirmingClose, setConfirmingClose] = useState(false);
  // The text was written for another result and the expert kept it: say so instead of rewriting their words.
  const [staleText, setStaleText] = useState(false);

  const draft: ReportDraft = { conclusion, content };
  const changes = mode === "review" ? diffReport(initial, draft, specialty) : [];
  const justified = justification.trim().length >= MIN_JUSTIFICATION;
  const ready = mode === "issue" ? acknowledged : changes.length > 0 && justified;

  const patch = (next: Partial<ReportContent>) => setContent((c) => ({ ...c, ...next }));
  const setHighlight = (i: number, value: string) =>
    patch({ highlights: content.highlights.map((h, j) => (j === i ? value : h)) as [string, string, string] });
  const setSection = (key: string, body: string) =>
    patch({ sections: content.sections.map((s) => (s.key === key ? { ...s, body } : s)) });
  const figures = content.keyFigures ?? [];
  const setFigure = (i: number, field: "label" | "value", value: string) =>
    patch({ keyFigures: figures.map((f, j) => (j === i ? { ...f, [field]: value } : f)) });

  const dirty =
    mode === "review"
      ? changes.length > 0 || justification.trim().length > 0
      : conclusion !== initial.conclusion || JSON.stringify(content) !== JSON.stringify(initial.content);

  function requestClose() {
    if (dirty) setConfirmingClose(true);
    else onCancel();
  }

  function changeConclusion(next: ReportConclusion) {
    const untouched = JSON.stringify(content) === JSON.stringify(draftContent(service, specialty, conclusion));
    if (mode === "issue" && untouched) {
      setContent(draftContent(service, specialty, next));
      setStaleText(false);
    } else {
      setStaleText(next !== initial.conclusion);
    }
    setConclusion(next);
  }

  const [docLine1, docLine2] = documentTitle(service, specialty);
  const submitLabel = mode === "issue" ? "Emitir laudo" : "Salvar nova versão";

  return (
    <Sheet
      wide
      kicker={kicker}
      title={mode === "issue" ? `Emitir ${docLine1.toLowerCase()} ${docLine2.toLowerCase()}` : "Revisar laudo"}
      closeLabel={mode === "issue" ? "Fechar sem emitir" : "Encerrar revisão sem salvar"}
      onClose={requestClose}
      footer={
        <div className={styles.footer}>
          {mode === "issue" ? (
            <>
              <label className={styles.acknowledge}>
                <input type="checkbox" checked={acknowledged} onChange={(e) => setAcknowledged(e.target.checked)} />
                <span>Conferi o exame e o laudo pode ser entregue ao cliente.</span>
              </label>
              <p className={styles.hint}>Uma revisão gera nova versão; a anterior fica guardada.</p>
            </>
          ) : (
            <p className={styles.hint} aria-live="polite">
              {changes.length === 0
                ? "Nenhuma alteração ainda."
                : `${changes.length} ${changes.length === 1 ? "campo alterado" : "campos alterados"}`}
              {changes.length > 0 && !justified && ` · justificativa com ao menos ${MIN_JUSTIFICATION} caracteres`}
            </p>
          )}
          <div className={styles.buttons}>
            <Button variant="outline" onClick={requestClose}>
              Cancelar
            </Button>
            <Button
              disabled={!ready}
              onClick={() => onSubmit(mode === "review" ? { ...draft, justification: justification.trim() } : draft)}
            >
              {submitLabel}
            </Button>
          </div>
        </div>
      }
    >
      <fieldset className={styles.block}>
        <legend>
          <span className={styles.number}>01</span> {labels.conclusion}
        </legend>
        <FormField label="Resultado">
          {(id) => (
            <Select id={id} value={conclusion} onChange={(e) => changeConclusion(e.target.value as ReportConclusion)}>
              {selectOptions(CONCLUSIONS.map((c) => [c, conclusionLabel(c, area, specialty)] as const))}
            </Select>
          )}
        </FormField>
        {staleText && (
          <p className={styles.warning} role="note">
            O texto foi escrito para outro resultado. Revise a frase-título, o resumo, os fundamentos e as seções antes
            de {mode === "issue" ? "emitir" : "salvar"}.
          </p>
        )}
        <FormField label="Frase-título">
          {(id) => <Input id={id} value={content.headline} onChange={(e) => patch({ headline: e.target.value })} />}
        </FormField>
        <FormField label="Resumo">
          {(id) => (
            <Textarea id={id} rows={3} value={content.summary} onChange={(e) => patch({ summary: e.target.value })} />
          )}
        </FormField>
        {area === "documentos" && (
          <FormField label="Grau">
            {(id) => (
              <Select
                id={id}
                value={content.degree ?? "inconclusive"}
                onChange={(e) => patch({ degree: e.target.value as ReportDegree })}
              >
                {selectOptions(Object.entries(DEGREE_LABELS))}
              </Select>
            )}
          </FormField>
        )}
        {area === "calculos" && (
          <div className={styles.figures}>
            <p className={styles.subhead}>Números-chave</p>
            {figures.map((f, i) => (
              <div key={i} className={styles.figure}>
                <Input
                  aria-label={`Número-chave ${i + 1}: rótulo`}
                  value={f.label}
                  onChange={(e) => setFigure(i, "label", e.target.value)}
                />
                <Input
                  aria-label={`Número-chave ${i + 1}: valor`}
                  className="mono"
                  value={f.value}
                  onChange={(e) => setFigure(i, "value", e.target.value)}
                />
                <button
                  type="button"
                  className={styles.remove}
                  aria-label={`Remover número-chave ${i + 1}`}
                  onClick={() => patch({ keyFigures: figures.filter((_, j) => j !== i) })}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
            ))}
            {figures.length < 4 && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => patch({ keyFigures: [...figures, { label: "", value: "" }] })}
              >
                <Plus size={14} aria-hidden="true" /> Adicionar número-chave
              </Button>
            )}
          </div>
        )}
      </fieldset>

      <fieldset className={styles.block}>
        <legend>
          <span className={styles.number}>03</span> {labels.highlights}
        </legend>
        {content.highlights.map((h, i) => (
          <FormField key={i} label={`Fundamento ${i + 1}`}>
            {(id) => <Input id={id} value={h} onChange={(e) => setHighlight(i, e.target.value)} />}
          </FormField>
        ))}
      </fieldset>

      <fieldset className={styles.block}>
        <legend>Corpo do documento</legend>
        {content.sections.map((section, i) => (
          <FormField key={section.key} label={`Seção ${pad(i + 1)} · ${section.title}`}>
            {(id) => (
              <Textarea
                id={id}
                rows={4}
                value={section.body}
                onChange={(e) => setSection(section.key, e.target.value)}
              />
            )}
          </FormField>
        ))}
      </fieldset>

      {mode === "review" && (
        <fieldset className={styles.block}>
          <legend>Justificativa</legend>
          <FormField
            label="Justificativa da revisão"
            hint={`Fica no registro de custódia e na auditoria. Mínimo de ${MIN_JUSTIFICATION} caracteres.`}
          >
            {(id) => (
              <Textarea id={id} rows={3} value={justification} onChange={(e) => setJustification(e.target.value)} />
            )}
          </FormField>
        </fieldset>
      )}
      <DialogPresence>
        {confirmingClose && (
          <ConfirmDialog
            key="discard"
            title={mode === "review" ? "Descartar a revisão?" : "Descartar o laudo?"}
            confirmLabel="Descartar"
            danger
            onClose={() => setConfirmingClose(false)}
            onConfirm={() => onCancel()}
          >
            <p>
              {mode === "review"
                ? "As alterações desta revisão não serão salvas, e a versão vigente continua a mesma."
                : "O texto escrito até aqui não será guardado, e o laudo não é emitido."}
            </p>
          </ConfirmDialog>
        )}
      </DialogPresence>
    </Sheet>
  );
}
