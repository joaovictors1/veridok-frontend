import { SIGNATURE_A } from "../lib/strokes";
import { Reveal } from "./reveal";
import shared from "./shared.module.css";
import styles from "./manifesto.module.css";

export function Manifesto() {
  return (
    <section id="manifesto" className={`${styles.section} ${shared.section}`} aria-labelledby="manifesto-title">
      <div className={styles.words} aria-hidden="true">
        <span>TRAÇO · CONTEXTO</span>
        <span>MÉTODO · CLAREZA</span>
      </div>

      <div className={`${shared.container} ${styles.grid}`}>
        <div>
          <Reveal as="p" className={shared.eyebrow}>
            01 / O olhar técnico
          </Reveal>
          <Reveal as="h2" index={1} className={`${shared.title} ${styles.title}`} >
            <span id="manifesto-title">Onde um olhar vê uma assinatura, a perícia investiga os detalhes.</span>
          </Reveal>
          <Reveal as="p" index={2} className={`${shared.lead} ${styles.lead}`}>
            A análise documental exige comparação, contexto e fundamentação. A Veridok apresenta uma abordagem técnica
            para examinar o material e comunicar suas conclusões com clareza.
          </Reveal>
        </div>

        <Reveal index={2} className={styles.cutout}>
          <svg viewBox="0 0 360 300" role="img" aria-label="Recorte ilustrativo de um documento com um traço manuscrito fictício destacado por uma anotação em azul.">
            <rect x="8" y="8" width="344" height="284" rx="3" fill="#FBFAF6" stroke="#D9DDE6" />
            {[44, 64, 84].map((y) => (
              <rect key={y} x="30" y={y} width={y === 84 ? 170 : 290} height="5" rx="2.5" fill="#D6DBE7" />
            ))}
            <g transform="translate(-2 120) scale(.88)" fill="none" stroke="#16224F" strokeLinecap="round" strokeLinejoin="round">
              <path d={SIGNATURE_A.main} strokeWidth="3.2" />
              <path d={SIGNATURE_A.flourish} strokeWidth="1.8" />
            </g>
            <ellipse cx="128" cy="198" rx="62" ry="34" fill="none" stroke="#1553E8" strokeWidth="1.8" strokeDasharray="5 4" transform="rotate(-8 128 198)" />
            <path d="M178 178 C 215 150 240 132 262 118" stroke="#1553E8" strokeWidth="1.4" fill="none" />
            <text x="236" y="108" fill="#1553E8" fontFamily="var(--font-mono)" fontSize="12" letterSpacing=".06em">
              traço inicial
            </text>
          </svg>
          <p className={styles.cutoutCaption}>Recorte ilustrativo</p>
        </Reveal>
      </div>
    </section>
  );
}
