"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/ui";
import { LANDING_SERVICES, NAV_LINKS } from "../content";
import { LandingPhoto } from "./landing-photo";
import shared from "./shared.module.css";
import styles from "./site-header.module.css";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const megaButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen && !megaOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (menuOpen) {
        setMenuOpen(false);
        menuButton.current?.focus();
      } else {
        setMegaOpen(false);
        megaButton.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen, megaOpen]);

  const close = () => {
    setMenuOpen(false);
    setMegaOpen(false);
  };

  return (
    <header className={styles.header} onMouseLeave={() => setMegaOpen(false)}>
      <a href="#main-content" className="skip-link">
        Pular para o conteúdo
      </a>
      <div className={`${shared.container} wrap ${styles.bar}`}>
        <Logo href="/" />

        <nav aria-label="Principal" className={`${styles.nav} ${menuOpen ? styles.navOpen : ""}`} id="site-nav">
          <button
            ref={megaButton}
            type="button"
            className={styles.navLink}
            aria-expanded={megaOpen}
            aria-controls="mega-servicos"
            onClick={() => setMegaOpen((o) => !o)}
            onMouseEnter={() => setMegaOpen(true)}
          >
            Serviços
            <ChevronDown size={15} aria-hidden="true" className={megaOpen ? styles.chevronOpen : styles.chevron} />
          </button>
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} className={styles.navLink} onClick={close}>
              {l.label}
            </a>
          ))}
          <Link href="/client/login" className={`${styles.navLink} ${styles.login}`} onClick={close}>
            Entrar
          </Link>
          <a href="#solicitar" className={`${shared.btn} ${shared.btnPrimary} ${styles.cta}`} onClick={close}>
            Solicitar análise
          </a>
        </nav>

        <button
          ref={menuButton}
          type="button"
          className={styles.menuButton}
          aria-expanded={menuOpen}
          aria-controls="site-nav"
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          <span className="sr-only">{menuOpen ? "Fechar menu" : "Abrir menu"}</span>
        </button>
      </div>

      <div id="mega-servicos" className={`${styles.mega} ${megaOpen ? styles.megaOpen : ""}`} hidden={!megaOpen}>
        <div className={`${shared.container} wrap ${styles.megaGrid}`}>
          {LANDING_SERVICES.map((s, i) => (
            <a key={s.key} href={`#servico-${s.key}`} className={styles.megaCard} onClick={close}>
              <LandingPhoto src={s.image} alt="" ratio="16/10" sizes="18rem" hoverZoom className={styles.megaPhoto} />
              <span className={styles.megaNumber}>0{i + 1}</span>
              <strong>{s.title}</strong>
              <span>{s.description}</span>
            </a>
          ))}
        </div>
      </div>
    </header>
  );
}
