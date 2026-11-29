"use client";

/*
 * Landing built with tasteskill 2.5 (design-taste-frontend), reimplemented in CSS Modules on tokens.css.
 * kind: service · category: perícia grafotécnica e documentoscopia · main action: Solicitar análise
 * deal: palette = the client's own brand colours (navy #16224f, ink #0b1130, blue #1553e8) via the brand path,
 *   pairing = the brand's Spectral + IBM Plex (kept over the deal); hero = photo (data-calm left);
 *   nav = nav-mega; footer = footer-columns (footer-visit re-dealt: no street address in the brief);
 *   close = close-type; rhythm = dark-band; buttons = solid; mark = the real Veridok logo.
 * moments: photo-chapters (services) and word-highlight (statement). No effects, grounds or scroll reveals.
 */

import { useRef, useState } from "react";
import type { ServiceKey } from "@/types/domain";
import type { RequestedService } from "./content";
import { ClientAreaSection } from "./components/client-area-section";
import { ExamLab } from "./components/exam-lab";
import { Faq } from "./components/faq";
import { Hero } from "./components/hero";
import { Method } from "./components/method";
import { RequestSection } from "./components/request-section";
import { Services } from "./components/services";
import { SiteFooter } from "./components/site-footer";
import { SiteHeader } from "./components/site-header";
import { Statement } from "./components/statement";

export function LandingPage() {
  const [service, setService] = useState<RequestedService | "">("");
  const serviceField = useRef<HTMLSelectElement | null>(null);

  /** Selecting a service preselects it in the form and moves the visitor there. */
  function selectService(key: ServiceKey) {
    setService(key);
    const target = document.getElementById("solicitar");
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", "#solicitar");
    window.setTimeout(() => serviceField.current?.focus({ preventScroll: true }), 600);
  }

  return (
    <>
      <SiteHeader />
      <main id="main-content">
        <Hero />
        <Services onSelect={selectService} />
        <Statement />
        <ExamLab />
        <Method />
        <ClientAreaSection />
        <Faq />
        <RequestSection service={service} onServiceChange={setService} serviceFieldRef={serviceField} />
      </main>
      <SiteFooter />
    </>
  );
}
