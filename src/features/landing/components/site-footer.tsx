import Link from "next/link";
import { Logo } from "@/components/ui";
import shared from "./shared.module.css";
import styles from "./site-footer.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.frame}>
      <div className={styles.panel}>
        <div className={`${shared.container} ${styles.grid}`}>
          <div className={styles.brand}>
            <Logo href="/" variant="dark" />
            <p className={styles.tagline}>Perícia grafotécnica e documentoscopia</p>
            <p className={styles.phrase}>Clareza para questões que exigem um olhar técnico.</p>
          </div>

          <nav aria-label="Rodapé" className={styles.nav}>
            <a href="#servicos">Serviços</a>
            <a href="#como-funciona">Como funciona</a>
            <a href="#duvidas">Dúvidas</a>
            <a href="#solicitar">Solicitar análise</a>
            <Link href="/client/login">Área do cliente</Link>
          </nav>
        </div>

        <div className={`${shared.container} ${styles.bottom}`}>
          <p>© 2026 Veridok. Página demonstrativa. As áreas vinculadas utilizam dados fictícios.</p>
          <Link href="/admin/login" className={styles.internal}>
            Acesso interno
          </Link>
        </div>
      </div>
    </footer>
  );
}
