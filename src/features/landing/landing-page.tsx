"use client";

import { useRef, useState } from "react";
import type { ServiceKey } from "@/types/domain";
import type { RequestedService } from "./content";
import { ClientAreaSection } from "./components/client-area-section";
import { ExamLab } from "./components/exam-lab";
import { Faq } from "./components/faq";
import { Hero } from "./components/hero";
import { Manifesto } from "./components/manifesto";
import { Method } from "./components/method";
import { RequestSection } from "./components/request-section";
import { Services } from "./components/services";
import { SiteFooter } from "./components/site-footer";
import { SiteHeader } from "./components/site-header";

export function LandingPage() {
  const [service, setService] = useState<RequestedService | "">("");
  const serviceField = useRef<HTMLSelectElement | null>(null);

  /** Selecting a service row preselects it in the form and moves the visitor there. */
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
        <Manifesto />
        <Services onSelect={selectService} />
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
