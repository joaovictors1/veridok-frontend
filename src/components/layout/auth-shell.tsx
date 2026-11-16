import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/ui";
import { AuthArt } from "./auth-art";
import styles from "./auth-shell.module.css";

interface AuthShellProps {
  /** "client" uses the navy editorial side; "admin" a darker internal variant. */
  variant: "client" | "admin";
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthShell({ variant, title, description, children, footer }: AuthShellProps) {
  const admin = variant === "admin";
  return (
    <div className={`${styles.page} ${admin ? styles.admin : ""}`}>
      <aside className={styles.side}>
        <Logo href="/" variant="dark" suffix={admin ? "admin" : undefined} />

        <AuthArt variant={variant} />

        <p className={styles.quote}>
          {admin ? "Cadeia de custódia, laudos e equipe em um só painel." : "A precisão deixa vestígios."}
        </p>
        <p className={styles.sideNote}>
          {admin
            ? "Ambiente interno de demonstração, com dados fictícios."
            : "Acompanhe seus casos, arquivos e laudos com clareza em cada etapa."}
        </p>
      </aside>

      <main id="main-content" className={styles.main}>
        <Link href="/" className={styles.back}>
          ← Voltar ao site
        </Link>
        <div className={styles.card}>
          {admin && <span className={styles.badge}>Acesso interno</span>}
          <h1>{title}</h1>
          <p className={styles.description}>{description}</p>
          <div className={styles.demo}>
            Acesso demonstrativo: nenhuma credencial é verificada, enviada ou armazenada.
          </div>
          {children}
          {footer && <div className={styles.footer}>{footer}</div>}
        </div>
      </main>
    </div>
  );
}
