"use client";

import { ArrowUpRight } from "lucide-react";
import { EBOOK } from "../content";
import { FlipBook } from "./flip-book";
import { Reveal } from "./reveal";
import { RevealLines } from "./reveal-lines";
import shared from "./shared.module.css";
import styles from "./ebook.module.css";
import { SectionMark } from "./section-mark";

/** The Veridok e-book, described from the book itself: a book that leafs through its first pages, its seven parts and the checkout link. */
export function Ebook() {
  return (
    <section id="ebook" className={`${styles.section} ${shared.section}`} aria-labelledby="ebook-title">
      <div className={`${shared.container} ${styles.grid}`}>
        <Reveal className={styles.stage}>
          <FlipBook />
          <dl className={styles.stats}>
            {EBOOK.stats.map((s) => (
              <div key={s.label}>
                <dt>{s.value}</dt>
                <dd>{s.label}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <div className={styles.copy}>
          <SectionMark n={6}>{`E-book · ${EBOOK.edition}`}</SectionMark>
          <RevealLines id="ebook-title" className={`${shared.title} ${styles.title}`}>
            {`${EBOOK.title}: ${EBOOK.titleTail}`}
          </RevealLines>
          <Reveal as="p" index={1} className={styles.subtitle}>
            {EBOOK.subtitle}, por {EBOOK.author}
          </Reveal>
          <Reveal as="p" index={1} className={styles.summary}>
            {EBOOK.summary}
          </Reveal>

          <Reveal index={2}>
            <ol className={styles.parts} aria-label="As sete partes do guia">
              {EBOOK.parts.map((part) => (
                <li key={part.number}>
                  <span className={styles.partNumber}>{part.number}</span>
                  <span>
                    <strong>{part.title}</strong>
                    <small>{part.text}</small>
                  </span>
                </li>
              ))}
            </ol>
            <a
              href={EBOOK.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`${shared.btn} ${shared.btnPrimary} ${styles.cta}`}
            >
              Quero o e-book
              <ArrowUpRight size={16} aria-hidden="true" />
              <span className="sr-only">(abre a página de compra em nova aba)</span>
            </a>
            <p className={styles.note}>Pagamento seguro pela Greenn · cartão, Pix ou boleto.</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
