"use client";

import { useEffect, useRef, useState } from "react";
import { useFinePointer, useSafeReducedMotion } from "@/components/motion";
import type { RequestedService } from "./content";
import { ClientAreaSection } from "./components/client-area-section";
import { Ebook } from "./components/ebook";
import { Faq } from "./components/faq";
import { Hero } from "./components/hero";
import { IntegrityBench } from "./components/integrity-bench";
import { Manifesto } from "./components/manifesto";
import { Method } from "./components/method";
import { PracticeAreas } from "./components/practice-areas";
import { RequestSection } from "./components/request-section";
import { Services } from "./components/services";
import { SiteFooter } from "./components/site-footer";
import { SiteHeader } from "./components/site-header";
import { Team } from "./components/team";
import { TraceBench } from "./components/trace-bench";
import { createSmoothScroll, scrollToElement } from "./lib/smooth-scroll";
import styles from "./landing.module.css";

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
  function selectService(key: RequestedService) {
    setService(key);
    scrollToElement(document.getElementById("solicitar"));
    history.replaceState(null, "", "#solicitar");
    window.setTimeout(() => serviceField.current?.focus({ preventScroll: true }), 600);
  }

  return (
    <div className={styles.landing}>
      <SiteHeader />
      <main id="main-content">
        <Hero onSelect={selectService} />
        <Manifesto />
        <PracticeAreas onSelect={selectService} />
        <Services onSelect={selectService} />
        <IntegrityBench />
        <TraceBench />
        <Team />
        <Method />
        <Ebook />
        <ClientAreaSection />
        <Faq />
        <RequestSection service={service} onServiceChange={setService} serviceFieldRef={serviceField} />
      </main>
      <SiteFooter />
    </div>
  );
}
