"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent, RefObject } from "react";
import { PROFILE_OPTIONS, SERVICE_OPTIONS } from "../content";
import type { RequestedService } from "../content";
import { IMAGES } from "../content";
import { LandingPhoto } from "./landing-photo";
import shared from "./shared.module.css";
import styles from "./request-section.module.css";

type Phase = "idle" | "preparing" | "done";
type Errors = Partial<Record<"name" | "email" | "profile" | "service" | "context", string>>;

interface RequestSectionProps {
  service: RequestedService | "";
  onServiceChange: (service: RequestedService | "") => void;
  serviceFieldRef: RefObject<HTMLSelectElement | null>;
}

/**
 * Demonstration form: nothing is sent, stored or persisted. Submitting only updates local UI state.
 */
export function RequestSection({ service, onServiceChange, serviceFieldRef }: RequestSectionProps) {
  const uid = useId();
  const [phase, setPhase] = useState<Phase>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [name, setName] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  useEffect(() => {
    if (phase === "done") resultRef.current?.focus();
  }, [phase]);

  function validate(data: FormData): Errors {
    const found: Errors = {};
    const nameValue = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    if (!nameValue) found.name = "Informe seu nome.";
    if (!email) found.email = "Informe seu e-mail.";
    else if (!/^\S+@\S+\.\S+$/.test(email)) found.email = "Informe um e-mail válido, como nome@exemplo.com.";
    if (!String(data.get("profile") ?? "")) found.profile = "Selecione o seu perfil.";
    if (!String(data.get("service") ?? "")) found.service = "Selecione o serviço de interesse.";
    if (!String(data.get("context") ?? "").trim()) found.context = "Descreva o contexto de forma geral.";
    return found;
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const found = validate(data);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setName(String(data.get("name")).trim());
    setPhase("preparing");
    timer.current = setTimeout(() => setPhase("done"), 1400);
  }

  function reset() {
    setPhase("idle");
    setErrors({});
  }

  const fieldProps = (key: keyof Errors) => ({
    "aria-invalid": errors[key] ? (true as const) : undefined,
    "aria-describedby": errors[key] ? `${uid}-${key}-error` : undefined,
  });
  const error = (key: keyof Errors) =>
    errors[key] ? (
      <p id={`${uid}-${key}-error`} className={styles.error}>
        {errors[key]}
      </p>
    ) : null;

  return (
    <section
      id="solicitar"
      className={`${styles.section} ${shared.section} ${shared.screen}`}
      aria-labelledby="request-title"
    >
      <div className={`${shared.container} wrap`}>
        <div className={styles.panel}>
          <div className={styles.formArea}>
            {phase === "done" ? (
              <div className={styles.result} role="status">
                <h3 ref={resultRef} tabIndex={-1}>
                  Demonstração concluída
                </h3>
                <p>
                  Nenhuma solicitação foi enviada. Esta interface mostra como poderá funcionar o primeiro contato com a
                  Veridok.
                </p>
                {name && <p className={styles.resultName}>Preenchido por: {name}</p>}
                <button type="button" className={`${shared.btn} ${shared.btnOutline}`} onClick={reset}>
                  Voltar ao formulário
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate aria-busy={phase === "preparing"}>
                <p className={styles.demoNotice}>
                  Formulário demonstrativo: as informações não serão enviadas nem armazenadas.
                </p>

                <div className={styles.row}>
                  <div className={styles.field}>
                    <label htmlFor={`${uid}-name`}>Nome</label>
                    <input
                      id={`${uid}-name`}
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      {...fieldProps("name")}
                    />
                    {error("name")}
                  </div>
                  <div className={styles.field}>
                    <label htmlFor={`${uid}-email`}>E-mail</label>
                    <input
                      id={`${uid}-email`}
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      {...fieldProps("email")}
                    />
                    {error("email")}
                  </div>
                </div>

                <div className={styles.row}>
                  <div className={styles.field}>
                    <label htmlFor={`${uid}-profile`}>Perfil</label>
                    <select id={`${uid}-profile`} name="profile" defaultValue="" required {...fieldProps("profile")}>
                      {PROFILE_OPTIONS.map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                    {error("profile")}
                  </div>
                  <div className={styles.field}>
                    <label htmlFor={`${uid}-service`}>Serviço</label>
                    <select
                      id={`${uid}-service`}
                      name="service"
                      ref={serviceFieldRef}
                      value={service}
                      onChange={(e) => onServiceChange(e.target.value as RequestedService | "")}
                      required
                      {...fieldProps("service")}
                    >
                      {SERVICE_OPTIONS.map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                    {error("service")}
                  </div>
                </div>

                <div className={styles.field}>
                  <label htmlFor={`${uid}-context`}>Contexto</label>
                  <textarea
                    id={`${uid}-context`}
                    name="context"
                    rows={5}
                    required
                    aria-describedby={`${uid}-context-hint${errors.context ? ` ${uid}-context-error` : ""}`}
                    aria-invalid={errors.context ? true : undefined}
                  />
                  <p id={`${uid}-context-hint`} className={styles.hint}>
                    Descreva o objetivo de forma geral. Não inclua dados sensíveis nesta demonstração.
                  </p>
                  {error("context")}
                </div>

                <button
                  type="submit"
                  className={`${shared.btn} ${shared.btnPrimary} ${styles.submit}`}
                  disabled={phase === "preparing"}
                >
                  {phase === "preparing" ? "Preparando demonstração…" : "Simular solicitação"}
                </button>
              </form>
            )}
          </div>
          <div className={styles.side}>
            <LandingPhoto
              src={IMAGES.close}
              alt="Mão desliza uma pasta de documentos sobre a mesa em direção a quem fará o exame."
              sizes="(min-width: 62rem) 80vw, 200vw"
              className={styles.sidePhoto}
            />
            <div className={styles.sideWords}>
              <h2 className={`${shared.title} ${styles.sideTitle}`} id="request-title">
                Solicitar análise
              </h2>
              <p className={styles.sideText}>
                Descreva o que precisa esclarecer e indique o serviço. Documentos ficam para depois da triagem.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
