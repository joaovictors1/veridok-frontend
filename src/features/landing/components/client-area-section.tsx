import { Check } from "lucide-react";
import Link from "next/link";
import { CaseTrack } from "@/features/client/components/case-track";
import type { CaseRecord } from "@/types/domain";
import { Reveal } from "./reveal";
import { RevealLines } from "./reveal-lines";
import shared from "./shared.module.css";
import styles from "./client-area-section.module.css";

const POINTS = ["Etapas do caso", "Arquivos e laudos", "Solicitações de complemento"] as const;
/** Only the fields the track reads: the preview shows the client area's own timeline component. */
const PREVIEW_CASE = { id: "VD-1042", status: "examination" } as CaseRecord;
const FILES = [
  ["documento_questionado.pdf", "Peça questionada"],
  ["padrao_de_confronto_01.pdf", "Padrão de confronto"],
  ["padrao_de_confronto_02.jpg", "Padrão de confronto"],
] as const;

export function ClientAreaSection() {
  return (
    <section id="area-do-cliente" className={`${styles.section} ${shared.section}`} aria-labelledby="client-title">
      <div className={`${shared.container} ${styles.grid}`}>
        <div className={styles.text}>
          <Reveal as="p" className={shared.eyebrow}>
            05 / Área do cliente
          </Reveal>
          <RevealLines id="client-title" className={shared.title}>
            Seu caso, com mais clareza em cada etapa.
          </RevealLines>
          <Reveal as="p" index={2} className={`${shared.lead} ${styles.lead}`}>
            Uma área dedicada para acompanhar o andamento, consultar documentos e organizar as informações relacionadas
            à sua solicitação.
          </Reveal>
          <Reveal as="div" index={3}>
            <ul className={styles.points}>
              {POINTS.map((p) => (
                <li key={p}>
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="10" cy="10" r="8.5" />
                    <path d="m6.5 10.2 2.5 2.5 4.5-5" />
                  </svg>
                  {p}
                </li>
              ))}
            </ul>
            <Link href="/client/login" className={`${shared.btn} ${shared.btnPrimary}`}>
              Acessar área do cliente{" "}
              <span className={shared.arrow} aria-hidden="true">
                →
              </span>
            </Link>
          </Reveal>
        </div>

        <Reveal index={1} className={styles.previewWrap}>
          <div
            className={styles.preview}
            role="img"
            aria-label="Prévia ilustrativa da área do cliente, mostrando um caso demonstrativo com etapas, arquivos e status."
          >
            <div className={styles.chrome} aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
            <div className={styles.app} aria-hidden="true">
              <div className={styles.appBar}>
                <span className={styles.brand}>
                  <b>Veri</b>dok <small>área do cliente</small>
                </span>
                <span className={styles.avatar} />
              </div>
              <div className={styles.caseHead}>
                <div>
                  <strong>Caso demonstrativo</strong>
                  <span>Laudo pericial grafotécnico</span>
                </div>
                <span className={styles.status}>Em exame</span>
              </div>
              <div className={styles.realTrack}>
                <CaseTrack record={PREVIEW_CASE} share={false} />
              </div>
              <ul className={styles.files}>
                {FILES.map(([name, type]) => (
                  <li key={name}>
                    <span>{name}</span>
                    <em>{type}</em>
                    <span className={styles.ok}>
                      <Check size={12} className="inline-icon" aria-hidden="true" /> Registrado
                    </span>
                  </li>
                ))}
              </ul>
              <div className={styles.request}>Solicitação de complemento disponível quando necessário</div>
            </div>
          </div>
          <div className={`${styles.chip} ${styles.chipA}`} aria-hidden="true">
            <small>documento_questionado.pdf</small>
            <span>
              <b className={styles.hash}>806e…c358</b>{" "}
              <b className={styles.chipOk}>
                <Check size={12} className="inline-icon" aria-hidden="true" /> íntegro
              </b>
            </span>
          </div>
          <div className={`${styles.chip} ${styles.chipB}`} aria-hidden="true">
            <small>Caso VD-1042</small>
            <span>
              <i className={styles.pulse} /> Em exame · etapa 5 de 7
            </span>
          </div>
          <p className={styles.caption}>Prévia ilustrativa da área do cliente</p>
          <p className={styles.explain}>
            Cada arquivo enviado é registrado com data e identificador, para que o histórico do material possa ser
            consultado depois.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
