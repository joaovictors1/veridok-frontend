"use client";

import { useEffect, useRef, useState } from "react";
import { useFinePointer, useSafeReducedMotion } from "@/components/motion";
import type { ServiceKey } from "@/types/domain";
import type { RequestedService } from "./content";
import { Audiences } from "./components/audiences";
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
import { createSmoothScroll, scrollToElement } from "./lib/smooth-scroll";

export function LandingPage() {
  const [service, setService] = useState<RequestedService | "">("");
  const serviceField = useRef<HTMLSelectElement | null>(null);
  const reduce = useSafeReducedMotion();
  const finePointer = useFinePointer();

  // Lenis lives only while the landing is mounted, so it never reaches /client or /admin.
  useEffect(() => {
    const lenis = createSmoothScroll({ reduce, finePointer });
    return () => lenis?.destroy();
  }, [reduce, finePointer]);

  /** Selecting a service row preselects it in the form and moves the visitor there. */
  function selectService(key: ServiceKey) {
    setService(key);
    scrollToElement(document.getElementById("solicitar"));
    history.replaceState(null, "", "#solicitar");
    window.setTimeout(() => serviceField.current?.focus({ preventScroll: true }), 600);
  }

  return (
    <>
      <SiteHeader />
      <main id="main-content">
        <Hero />
        <Manifesto />
        <Audiences onSelect={selectService} />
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
