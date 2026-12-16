"use client";

import { Mail, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent, RefObject } from "react";
import { CONTACT, NEXT_STEPS, PROFILE_OPTIONS, RETURN_OPTIONS, SERVICE_GROUPS, SERVICE_OPTIONS } from "../content";
import type { RequestedService } from "../content";
import { Reveal } from "./reveal";
import { RevealLines } from "./reveal-lines";
import shared from "./shared.module.css";
import styles from "./request-section.module.css";

type Phase = "idle" | "preparing" | "done";
type ErrorKey = "name" | "email" | "phone" | "profile" | "service" | "context";
type Errors = Partial<Record<ErrorKey, string>>;
type ReturnBy = (typeof RETURN_OPTIONS)[number][0];

interface Summary {
  reference: string;
  name: string;
  profile: string;
  service: string;
  returnBy: string;
  deadline: string;
}

interface RequestSectionProps {
  service: RequestedService | "";
  onServiceChange: (service: RequestedService | "") => void;
  serviceFieldRef: RefObject<HTMLSelectElement | null>;
}

const labelOf = (options: ReadonlyArray<readonly [string, string]>, value: string) =>
  options.find(([v]) => v === value)?.[1] ?? "";

function formatDate(iso: string) {
  const [y, m, d] = iso.split("-");
  return y && m && d ? `${d}/${m}/${y}` : "";
}

/**
 * Demonstration form: nothing is sent, stored or persisted. Submitting only updates local UI state.
 * The contact channels beside it are real (see CONTACT in content.ts).
 */
export function RequestSection({ service, onServiceChange, serviceFieldRef }: RequestSectionProps) {
  const uid = useId();
  const [phase, setPhase] = useState<Phase>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [summary, setSummary] = useState<Summary | null>(null);
  const [returnBy, setReturnBy] = useState<ReturnBy>("whatsapp");
  const [hasDeadline, setHasDeadline] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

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
    const phoneDigits = String(data.get("phone") ?? "").replace(/\D/g, "");
    if (!nameValue) found.name = "Informe seu nome.";
    if (!email) found.email = "Informe seu e-mail.";
    else if (!/^\S+@\S+\.\S+$/.test(email)) found.email = "Informe um e-mail válido, como nome@exemplo.com.";
    if (returnBy !== "email" && !phoneDigits)
      found.phone = `Informe um celular com DDD para o retorno por ${returnBy === "whatsapp" ? "WhatsApp" : "ligação"}.`;
    else if (phoneDigits && (phoneDigits.length < 10 || phoneDigits.length > 13))
      found.phone = "Informe o número com DDD, como (79) 99999-0000.";
    if (!String(data.get("profile") ?? "")) found.profile = "Selecione o seu perfil.";
    if (!String(data.get("service") ?? "")) found.service = "Selecione o serviço de interesse.";
    if (!String(data.get("context") ?? "").trim()) found.context = "Descreva o que precisa ser esclarecido.";
    return found;
  }

  /** An error leaves as soon as its field changes; the next submit re-checks everything. */
  function clearError(name: string) {
    const key = name === "returnBy" ? "phone" : name;
    if (!(key in errors)) return;
    setErrors((current) => {
      const next = { ...current };
      delete next[key as ErrorKey];
      return next;
    });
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
    const deadline = String(data.get("deadline") ?? "");
    setSummary({
      reference: `VD-DEMO-${Math.floor(1000 + Math.random() * 9000)}`,
      name: String(data.get("name")).trim(),
      profile: labelOf(PROFILE_OPTIONS, String(data.get("profile"))),
      service: labelOf(SERVICE_OPTIONS, String(data.get("service"))),
      returnBy: labelOf(RETURN_OPTIONS, returnBy),
      deadline: !hasDeadline
        ? "Não informado"
        : deadline
          ? `Sim, até ${formatDate(deadline)}`
          : "Sim, data não informada",
    });
    setPhase("preparing");
    timer.current = setTimeout(() => setPhase("done"), 1400);
  }

  /** Back to the form with everything still filled in: the form never unmounts. */
  function edit() {
    setPhase("idle");
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[name="name"]')?.focus());
  }

  const fieldProps = (key: ErrorKey) => ({
    "aria-invalid": errors[key] ? (true as const) : undefined,
    "aria-describedby": errors[key] ? `${uid}-${key}-error` : undefined,
  });
  const error = (key: ErrorKey) =>
    errors[key] ? (
      <p id={`${uid}-${key}-error`} className={styles.error}>
        {errors[key]}
      </p>
    ) : null;

  return (
    <section id="solicitar" className={styles.section} aria-labelledby="request-title">
      <div className={styles.night}>
        <div className={shared.container}>
          <header className={styles.head}>
            <RevealLines id="request-title" className={styles.title} emphasis="uma pergunta.">
              O próximo passo começa com
            </RevealLines>
            <p className={styles.sideText}>Conte o que precisa esclarecer e indique o serviço de interesse.</p>
          </header>

          <div className={styles.body}>
            <div className={styles.side}>
              <h3 id="request-next" className={styles.nextTitle}>
                O que acontece depois
              </h3>
              <ol aria-labelledby="request-next" className={styles.next}>
                {NEXT_STEPS.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>

              <div className={styles.talk} role="group" aria-labelledby="request-talk">
                <h3 id="request-talk" className={styles.nextTitle}>
                  Prefere conversar antes?
                </h3>
                <p className={styles.talkHours}>{CONTACT.hours}</p>
                <div className={styles.talkActions}>
                  <a
                    href={CONTACT.whatsapp.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${shared.btn} ${shared.btnGhostLight}`}
                  >
                    <MessageCircle size={18} strokeWidth={1.75} aria-hidden="true" />
                    Conversar no WhatsApp
                    <span className="sr-only"> (abre em nova aba)</span>
                  </a>
                  <a href={CONTACT.phone.href} className={styles.talkLink}>
                    <Phone size={16} strokeWidth={1.75} aria-hidden="true" />
                    {CONTACT.phone.label}
                  </a>
                  <a href={CONTACT.email.href} className={styles.talkLink}>
                    <Mail size={16} strokeWidth={1.75} aria-hidden="true" />
                    {CONTACT.email.label}
                  </a>
                </div>
                <p className={styles.talkNote}>
                  WhatsApp e e-mail são para conversa. Documentos seguem só pela área do cliente.
                </p>
              </div>
            </div>

            <Reveal className={styles.formArea}>
              {phase === "done" && summary && (
                <div className={styles.result} role="status">
                  <h3 ref={resultRef} tabIndex={-1}>
                    Demonstração concluída
                  </h3>
                  <p>
                    Nenhuma solicitação foi enviada. Em funcionamento, você receberia a confirmação por e-mail e o
                    retorno da triagem por{" "}
                    {summary.returnBy === "WhatsApp" ? summary.returnBy : summary.returnBy.toLowerCase()}.
                  </p>
                  <dl className={styles.summary}>
                    <div>
                      <dt>Referência</dt>
                      <dd>
                        {summary.reference} <span className={styles.optional}>(demonstrativa)</span>
                      </dd>
                    </div>
                    <div>
                      <dt>Nome</dt>
                      <dd>{summary.name}</dd>
                    </div>
                    <div>
                      <dt>Perfil</dt>
                      <dd>{summary.profile}</dd>
                    </div>
                    <div>
                      <dt>Serviço</dt>
                      <dd>{summary.service}</dd>
                    </div>
                    <div>
                      <dt>Retorno</dt>
                      <dd>{summary.returnBy}</dd>
                    </div>
                    <div>
                      <dt>Prazo</dt>
                      <dd>{summary.deadline}</dd>
                    </div>
                  </dl>
                  <p>
                    Depois da triagem, os documentos seguem pela área do cliente, onde cada arquivo recebe registro de
                    integridade.
                  </p>
                  <div className={styles.resultActions}>
                    <Link href="/client/register" className={`${shared.btn} ${shared.btnPrimary}`}>
                      Criar acesso à área do cliente
                    </Link>
                    <button type="button" className={`${shared.btn} ${shared.btnOutline}`} onClick={edit}>
                      Editar solicitação
                    </button>
                  </div>
                </div>
              )}

              <form
                ref={formRef}
                onSubmit={handleSubmit}
                onChange={(e) => clearError((e.target as Element).getAttribute("name") ?? "")}
                noValidate
                aria-busy={phase === "preparing"}
                hidden={phase === "done"}
              >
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
                    <label htmlFor={`${uid}-phone`}>
                      Celular com WhatsApp{returnBy === "email" && <span className={styles.optional}> (opcional)</span>}
                    </label>
                    <input
                      id={`${uid}-phone`}
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel-national"
                      placeholder="(79) 99999-0000"
                      required={returnBy !== "email"}
                      {...fieldProps("phone")}
                    />
                    {error("phone")}
                  </div>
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
                </div>

                <fieldset className={styles.field}>
                  <legend>Como prefere o retorno?</legend>
                  <div className={styles.choices}>
                    {RETURN_OPTIONS.map(([value, label]) => (
                      <label key={value} className={styles.choice}>
                        <input
                          type="radio"
                          name="returnBy"
                          value={value}
                          checked={returnBy === value}
                          onChange={() => setReturnBy(value)}
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className={styles.row}>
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
                      <option value="">Selecione um serviço</option>
                      {SERVICE_GROUPS.map((group) => {
                        const options = group.options.map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ));
                        return group.label ? (
                          <optgroup key={group.label} label={group.label}>
                            {options}
                          </optgroup>
                        ) : (
                          options
                        );
                      })}
                    </select>
                    {error("service")}
                  </div>
                  <fieldset className={styles.field}>
                    <legend>Há prazo processual em curso?</legend>
                    <div className={styles.choices}>
                      {(
                        [
                          [false, "Não"],
                          [true, "Sim"],
                        ] as const
                      ).map(([value, label]) => (
                        <label key={label} className={styles.choice}>
                          <input
                            type="radio"
                            name="hasDeadline"
                            value={value ? "yes" : "no"}
                            checked={hasDeadline === value}
                            onChange={() => setHasDeadline(value)}
                          />
                          {label}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </div>

                {hasDeadline && (
                  <div className={styles.row}>
                    <div className={styles.field}>
                      <label htmlFor={`${uid}-deadline`}>
                        Data-limite<span className={styles.optional}> (se souber)</span>
                      </label>
                      <input
                        id={`${uid}-deadline`}
                        name="deadline"
                        type="date"
                        aria-describedby={`${uid}-deadline-hint`}
                      />
                      <p id={`${uid}-deadline-hint`} className={styles.hint}>
                        A triagem considera o prazo informado.
                      </p>
                    </div>
                  </div>
                )}

                <div className={styles.field}>
                  <label htmlFor={`${uid}-context`}>O que precisa ser esclarecido?</label>
                  <textarea
                    id={`${uid}-context`}
                    name="context"
                    rows={5}
                    required
                    aria-describedby={`${uid}-context-hint${errors.context ? ` ${uid}-context-error` : ""}`}
                    aria-invalid={errors.context ? true : undefined}
                  />
                  <div id={`${uid}-context-hint`} className={styles.hint}>
                    <p>Ajuda a triagem saber:</p>
                    <ul className={styles.prompts}>
                      <li>Há processo em curso?</li>
                      <li>Qual documento ou assinatura está em questão?</li>
                      <li>Você tem o original ou só uma cópia?</li>
                    </ul>
                    <p>Descreva de forma geral, sem dados sensíveis nesta demonstração.</p>
                  </div>
                  {error("context")}
                </div>

                <p className={styles.custody}>
                  <ShieldCheck size={20} strokeWidth={1.75} aria-hidden="true" />
                  <span>
                    Não envie documentos por aqui nem pelo WhatsApp. Depois da triagem, você envia os arquivos pela{" "}
                    <Link href="/client/login">área do cliente</Link>, onde cada um recebe registro de integridade
                    (hash) no recebimento.
                  </span>
                </p>

                <button
                  type="submit"
                  className={`${shared.btn} ${shared.btnPrimary} ${styles.submit}`}
                  disabled={phase === "preparing"}
                >
                  {phase === "preparing" ? "Preparando demonstração…" : "Simular solicitação"}
                </button>
                <p className={styles.privacy}>
                  Usamos estes dados apenas para responder à sua solicitação. A política de privacidade completa será
                  publicada antes do lançamento.
                </p>
              </form>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
