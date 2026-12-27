"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { AuthShell } from "@/components/layout/auth-shell";
import { AuthField, AuthSelect, PasswordField } from "../components/auth-field";
import { register } from "../session";
import { isEmail, validateDocument, validatePassword, validatePhone, PASSWORD_HINT } from "../validation";
import { ApiError } from "@/lib/api/request";
import styles from "../components/auth-form.module.css";

const QUALIFICATIONS: ReadonlyArray<readonly [string, string]> = [
  ["", "Selecione sua qualificação"],
  ["lawyer-judicial", "Advogado(a) — atuando em processo judicial"],
  ["lawyer-extrajudicial", "Advogado(a) — consulta extrajudicial"],
  ["party", "Parte em processo judicial, sem advogado constituído"],
  ["company", "Empresa — verificação interna de documentos"],
];

type Field = "name" | "document" | "phone" | "qualification" | "barId" | "email" | "password" | "confirm";
type Errors = Partial<Record<Field, string>>;

/** The sign-up is split in steps so the screen never needs to scroll. */
const STEPS: ReadonlyArray<{ title: string; fields: Field[] }> = [
  { title: "Seus dados", fields: ["name", "document", "phone"] },
  { title: "Perfil e contato", fields: ["qualification", "barId", "email"] },
  { title: "Crie sua senha", fields: ["password", "confirm"] },
];

export function ClientRegisterView() {
  const formRef = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [qualification, setQualification] = useState("");
  const [phase, setPhase] = useState<"form" | "done">("form");
  const [name, setName] = useState("");
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);

  const needsBarId = qualification.startsWith("lawyer");
  const isLast = step === STEPS.length - 1;

  function validate(fields: Field[], data: FormData): Errors {
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const found: Errors = {};
    for (const field of fields) {
      switch (field) {
        case "name":
          if (!get("name")) found.name = "Informe seu nome completo.";
          break;
        case "document": {
          const e = validateDocument(get("document"));
          if (e) found.document = e;
          break;
        }
        case "phone": {
          const e = validatePhone(get("phone"));
          if (e) found.phone = e;
          break;
        }
        case "qualification":
          if (!qualification) found.qualification = "Selecione sua qualificação.";
          break;
        case "barId":
          if (needsBarId && !get("barId")) found.barId = "Informe sua inscrição na OAB.";
          break;
        case "email":
          if (!get("email")) found.email = "Informe seu e-mail.";
          else if (!isEmail(get("email"))) found.email = "Informe um e-mail válido, como nome@exemplo.com.";
          break;
        case "password":
          found.password = validatePassword(String(data.get("password") ?? ""));
          if (!found.password) delete found.password;
          break;
        case "confirm":
          if (String(data.get("confirm") ?? "") !== String(data.get("password") ?? ""))
            found.confirm = "As senhas não coincidem.";
          break;
      }
    }
    return found;
  }

  /** The API refused a field: go back to the step that has it. */
  function showRefusal(error: ApiError) {
    const refused = Object.keys(error.fields) as Field[];
    const at = STEPS.findIndex((s) => s.fields.some((f) => refused.includes(f)));
    if (at < 0) return setFailure(error.message);
    setErrors(error.fields as Errors);
    setStep(at);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const found = validate(STEPS[step].fields, data);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (!isLast) {
      setStep(step + 1);
      // Move focus into the next step once it is visible
      requestAnimationFrame(() => {
        formRef.current
          ?.querySelector<HTMLElement>(`[data-step="${step + 1}"] input, [data-step="${step + 1}"] select`)
          ?.focus();
      });
      return;
    }
    const get = (field: Field) => String(data.get(field) ?? "").trim();
    setFailure("");
    setBusy(true);
    try {
      await register({
        name: get("name"),
        document: get("document"),
        phone: get("phone"),
        qualification: QUALIFICATIONS.find(([key]) => key === qualification)![1],
        barId: needsBarId ? get("barId") : null,
        email: get("email"),
        password: String(data.get("password")),
      });
      setName(get("name"));
      setPhase("done");
    } catch (error) {
      if (error instanceof ApiError) showRefusal(error);
    } finally {
      setBusy(false);
    }
  }

  if (phase === "done") {
    return (
      <AuthShell variant="client" title="Cadastro recebido" description="Falta só a validação da equipe.">
        <div className={styles.success} role="status">
          <p>
            {name.split(" ")[0]}, a equipe da Veridok vai conferir os seus dados e avisar por e-mail. Depois disso, você
            já pode enviar casos. Enquanto isso, conheça a sua área.
          </p>
          {/* A full page load: the area may have been prefetched before there was a session. */}
          <a
            href="/client/dashboard"
            className={styles.submit}
            style={{ display: "grid", placeItems: "center", textDecoration: "none" }}
          >
            Ir para a área do cliente
          </a>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      variant="client"
      title="Criar conta"
      description="Cadastre-se uma vez e envie novos casos sem preencher tudo de novo."
      footer={
        <>
          Já tem cadastro? <Link href="/client/login">Entrar</Link>
        </>
      }
    >
      <div className={styles.steps}>
        <span className={styles.stepCount}>
          Etapa {step + 1} de {STEPS.length}
        </span>
        <div className={styles.bar} aria-hidden="true">
          {STEPS.map((s, i) => (
            <i key={s.title} className={i <= step ? styles.on : ""} />
          ))}
        </div>
      </div>

      <form ref={formRef} onSubmit={(e) => void handleSubmit(e)} noValidate>
        {/* All steps stay mounted (just hidden) so typed values survive going back and forth */}
        <fieldset className={styles.stepPanel} data-step="0" hidden={step !== 0}>
          <legend className={styles.stepTitle}>{STEPS[0].title}</legend>
          <AuthField label="Nome completo / razão social" name="name" autoComplete="name" error={errors.name} />
          <AuthField
            label="CPF ou CNPJ"
            name="document"
            inputMode="numeric"
            autoComplete="off"
            error={errors.document}
          />
          <AuthField label="Telefone com WhatsApp" name="phone" type="tel" autoComplete="tel" error={errors.phone} />
        </fieldset>

        <fieldset className={styles.stepPanel} data-step="1" hidden={step !== 1}>
          <legend className={styles.stepTitle}>{STEPS[1].title}</legend>
          <AuthSelect
            label="Qualificação"
            name="qualification"
            options={QUALIFICATIONS}
            value={qualification}
            onChange={setQualification}
            error={errors.qualification}
          />
          {needsBarId && (
            <AuthField
              label="Inscrição na OAB"
              name="barId"
              placeholder="OAB/UF 0.000"
              autoComplete="off"
              error={errors.barId}
            />
          )}
          <AuthField
            label="E-mail (será o seu login)"
            name="email"
            type="email"
            autoComplete="email"
            error={errors.email}
          />
        </fieldset>

        <fieldset className={styles.stepPanel} data-step="2" hidden={step !== 2}>
          <legend className={styles.stepTitle}>{STEPS[2].title}</legend>
          <PasswordField
            label="Senha"
            name="password"
            autoComplete="new-password"
            hint={PASSWORD_HINT}
            error={errors.password}
          />
          <PasswordField label="Confirmar senha" name="confirm" autoComplete="new-password" error={errors.confirm} />
        </fieldset>

        <p className={failure ? styles.failure : undefined} role="alert">
          {failure}
        </p>
        <div className={styles.actions}>
          {step > 0 && (
            <button
              type="button"
              className={styles.secondary}
              onClick={() => {
                setErrors({});
                setStep(step - 1);
              }}
            >
              Voltar
            </button>
          )}
          <button type="submit" className={styles.submit} disabled={busy}>
            {busy ? "Criando…" : isLast ? "Criar conta" : "Continuar"}
          </button>
        </div>
      </form>
    </AuthShell>
  );
}
