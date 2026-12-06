import { Check } from "lucide-react";
import { SIGNATURE_A } from "@/features/landing/lib/strokes";
import styles from "./auth-art.module.css";

const STAGES = ["Cadastro", "Envio", "Triagem", "Exame", "Entrega"] as const;

/** Decorative composition for the auth side panel (fictional handwriting; the demo notice lives in the form card). */
export function AuthArt({ variant }: { variant: "client" | "admin" }) {
  return (
    <div className={styles.art} aria-hidden="true">
      <p className={styles.eyebrow}>{variant === "admin" ? "Painel interno" : "Exame documental"}</p>

      <svg viewBox="0 0 440 210" className={styles.signature}>
        <g fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" transform="translate(-6 -20)">
          <path d={SIGNATURE_A.main} strokeWidth="3.4" className={styles.draw} />
          <path d={SIGNATURE_A.flourish} strokeWidth="1.6" strokeOpacity=".5" className={styles.draw2} />
        </g>
        <ellipse
          cx="146"
          cy="96"
          rx="78"
          ry="44"
          fill="none"
          stroke="#6f97ff"
          strokeWidth="1.6"
          strokeDasharray="5 5"
          className={styles.mark}
        />
        <path
          d="M205 70 C 240 40 262 30 290 26"
          stroke="#6f97ff"
          strokeWidth="1.2"
          fill="none"
          className={styles.mark}
        />
        <text
          x="294"
          y="30"
          fill="#9db5ee"
          fontFamily="var(--font-mono)"
          fontSize="12"
          letterSpacing=".08em"
          className={styles.mark}
        >
          TRAÇO
        </text>
      </svg>

      <ol className={styles.stages}>
        {STAGES.map((stage, i) => (
          <li
            key={stage}
            className={i < 3 ? styles.done : i === 3 ? styles.current : ""}
            style={{ animationDelay: `${0.9 + i * 0.12}s` }}
          >
            <span>{i < 3 ? <Check size={12} className="inline-icon" aria-hidden="true" /> : i + 1}</span>
            {stage}
          </li>
        ))}
      </ol>
    </div>
  );
}
