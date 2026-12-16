import Link from "next/link";
import { Logo } from "@/components/ui";
import { CONTACT } from "../content";
import shared from "./shared.module.css";
import styles from "./site-footer.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.frame}>
      <div className={styles.panel}>
        <div className={`${shared.container} ${styles.grid}`}>
          <div className={styles.brand}>
            <Logo href="/" variant="dark" />
            <p className={styles.tagline}>Central de perícias</p>
            <p className={styles.phrase}>Clareza para questões que exigem um olhar técnico.</p>
          </div>

          <nav aria-label="Rodapé" className={styles.nav}>
            <a href="#areas">Áreas periciais</a>
            <a href="#servicos">Perícia grafotécnica</a>
            <a href="#equipe">Equipe</a>
            <a href="#como-funciona">Como funciona</a>
            <a href="#ebook">E-book</a>
            <a href="#duvidas">Dúvidas</a>
            <a href="#solicitar">Solicitar análise</a>
            <Link href="/client/login">Área do cliente</Link>
          </nav>

          <div className={styles.contact}>
            <h2 className={styles.contactTitle}>Contato</h2>
            <a href={CONTACT.whatsapp.href} target="_blank" rel="noopener noreferrer">
              WhatsApp {CONTACT.whatsapp.label}
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
            <a href={CONTACT.phone.href}>Telefone {CONTACT.phone.label}</a>
            <a href={CONTACT.email.href}>{CONTACT.email.label}</a>
            <p className={styles.contactHours}>{CONTACT.hours}</p>
            <p className={styles.contactNote}>Documentos só pela área do cliente, com registro de integridade.</p>
          </div>
        </div>

        <div className={`${shared.container} ${styles.bottom}`}>
          <div className={styles.legal}>
            {/* Same line as the footer of the Veridok report letterhead */}
            <p>
              CNPJ 70.121.763/0001-78 · Rua Rio Grande do Sul, 1240, Sala 04, Novo Paraíso, Aracaju/SE ·{" "}
              <a href="tel:+557933021078">(79) 3302-1078</a>
            </p>
            <p>© 2026 Veridok. A área do cliente desta página usa dados fictícios.</p>
          </div>
          <Link href="/admin/login" className={styles.internal}>
            Acesso interno
          </Link>
        </div>
      </div>
    </footer>
  );
}
