import Link from "next/link";
import { Logo } from "@/components/ui";
import { LANDING_SERVICES } from "../content";
import shared from "./shared.module.css";
import styles from "./site-footer.module.css";

/** Footer "columns" (re-dealt: footer-visit needs a street address the brief does not give). */
export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`${shared.container} wrap ${styles.grid}`}>
        <div className={styles.brand}>
          <Logo href="/" variant="dark" />
          <p>Perícia grafotécnica e documentoscopia.</p>
        </div>
        <nav aria-label="Serviços" className={styles.col}>
          <p className={styles.colTitle}>Serviços</p>
          {LANDING_SERVICES.map((s) => (
            <a key={s.key} href={`#servico-${s.key}`} className={shared.link}>
              {s.title}
            </a>
          ))}
        </nav>
        <nav aria-label="Veridok" className={styles.col}>
          <p className={styles.colTitle}>Veridok</p>
          <a href="#como-funciona" className={shared.link}>
            Como funciona
          </a>
          <a href="#duvidas" className={shared.link}>
            Dúvidas
          </a>
          <a href="#solicitar" className={shared.link}>
            Solicitar análise
          </a>
        </nav>
        <nav aria-label="Acesso" className={styles.col}>
          <p className={styles.colTitle}>Acesso</p>
          <Link href="/client/login" className={shared.link}>
            Área do cliente
          </Link>
          <Link href="/admin/login" className={shared.link}>
            Acesso interno
          </Link>
        </nav>
      </div>
      <div className={`${shared.container} wrap ${styles.legal}`}>
        <span>© 2026 Veridok.</span>
        <span>Página demonstrativa: as áreas vinculadas usam dados fictícios.</span>
      </div>
    </footer>
  );
}
