"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { AuthShell } from "@/components/layout/auth-shell";
import { AuthField, PasswordField } from "../components/auth-field";
import { askPasswordReset, enterClientArea, signIn } from "../session";
import { isEmail } from "../validation";
import styles from "../components/auth-form.module.css";

type Errors = Partial<Record<"email" | "password", string>>;

export function ClientLoginView({ next }: { next?: string }) {
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [notice, setNotice] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const found: Errors = {};
    const email = String(data.get("email") ?? "");
    if (!email.trim()) found.email = "Informe seu e-mail.";
    else if (!isEmail(email)) found.email = "Informe um e-mail válido, como nome@exemplo.com.";
    if (!String(data.get("password") ?? "")) found.password = "Informe sua senha.";
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setFailure("");
    setBusy(true);
    try {
      await signIn(email.trim(), String(data.get("password")));
      enterClientArea(next);
    } catch (error) {
      setFailure((error as Error).message);
      setBusy(false);
    }
  }

  async function recover() {
    const email = String(new FormData(formRef.current!).get("email") ?? "").trim();
    setNotice("");
    if (!isEmail(email)) {
      setErrors({ email: "Informe o seu e-mail para receber o link." });
      formRef.current?.querySelector<HTMLElement>('[name="email"]')?.focus();
      return;
    }
    setErrors({});
    try {
      await askPasswordReset(email);
      setNotice(`Se houver cadastro com ${email}, enviamos um link para criar a nova senha. Confira também o spam.`);
    } catch (error) {
      setFailure((error as Error).message);
    }
  }

  return (
    <AuthShell
      variant="client"
      title="Entrar na área do cliente"
      description="Acompanhe seus casos, arquivos, laudos e pedidos."
      footer={
        <>
          Ainda não tem cadastro? <Link href="/client/register">Criar conta</Link>
        </>
      }
    >
      <form ref={formRef} onSubmit={(e) => void handleSubmit(e)} noValidate>
        <AuthField label="E-mail" name="email" type="email" autoComplete="email" error={errors.email} />
        <PasswordField label="Senha" name="password" autoComplete="current-password" error={errors.password} />

        <div className={styles.inline}>
          <button type="button" className={styles.linkButton} onClick={() => void recover()}>
            Esqueci minha senha
          </button>
        </div>
        <p className={notice ? styles.notice : undefined} role="status">
          {notice}
        </p>
        <p className={failure ? styles.failure : undefined} role="alert">
          {failure}
        </p>

        <button type="submit" className={styles.submit} disabled={busy}>
          {busy ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </AuthShell>
  );
}
