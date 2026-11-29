import { FileText } from "lucide-react";
import Link from "next/link";
import { CaseTrack } from "@/features/client/components/case-track";
import type { CaseRecord } from "@/types/domain";
import shared from "./shared.module.css";
import styles from "./client-area-section.module.css";

/** Only the fields the track reads; the panel shows the real client-area component. */
const PREVIEW_CASE = { id: "VD-1042", status: "examination" } as CaseRecord;

const FILES = [
  ["documento_questionado.pdf", "806e…c358"],
  ["padrao_de_confronto_01.pdf", "5dde…3996"],
  ["padrao_de_confronto_02.jpg", "eb3d…2ce4"],
] as const;

/** Dealt rhythm "dark-band": the page's one dark section, showing the client area's own UI. */
export function ClientAreaSection() {
  return (
    <section
      id="area-do-cliente"
      className={`${shared.section} ${shared.screen} ${styles.band}`}
      aria-labelledby="client-title"
    >
      <div className={`${shared.container} wrap ${shared.split} ${styles.grid}`}>
        <div>
          <h2 id="client-title" className={`${shared.title} ${styles.title}`}>
            Acompanhamento do caso na área do cliente
          </h2>
          <p className={`${shared.lead} ${styles.lead}`}>
            Etapas, arquivos e laudos em um só lugar. Cada arquivo enviado recebe data, hora e um código de integridade.
          </p>
          <Link href="/client/login" className={`${shared.btn} ${shared.btnOutline} ${styles.cta}`}>
            Entrar na área do cliente <span className={shared.arrow}>→</span>
          </Link>
        </div>

        <div className={`${styles.app} app-frame`} aria-hidden="true">
          <div className={styles.appBar}>
            <span />
            <span />
            <span />
          </div>
          <div className={styles.appBody}>
            <div className={styles.caseHead}>
              <div>
                <span className={styles.caseId}>VD-1042</span>
                <strong>Laudo pericial grafotécnico</strong>
              </div>
              <span className={styles.pill}>Em exame</span>
            </div>
            <CaseTrack record={PREVIEW_CASE} />
            <ul className={styles.files}>
              {FILES.map(([name, hash]) => (
                <li key={name}>
                  <FileText size={15} />
                  <span className={styles.fileName}>{name}</span>
                  <span className={styles.hash}>{hash}</span>
                  <span className={styles.ok}>✓ Registrado</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
