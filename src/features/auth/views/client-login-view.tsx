"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { AuthShell } from "@/components/layout/auth-shell";
import { AuthField, PasswordField } from "../components/auth-field";
import { isEmail } from "../validation";
import styles from "../components/auth-form.module.css";

type Errors = Partial<Record<"email" | "password", string>>;

export function ClientLoginView() {
  const router = useRouter();
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [recovery, setRecovery] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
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
    setBusy(true);
    router.push("/client/dashboard");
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
      <form onSubmit={handleSubmit} noValidate>
        <AuthField label="E-mail" name="email" type="email" autoComplete="email" error={errors.email} />
        <PasswordField label="Senha" name="password" autoComplete="current-password" error={errors.password} />

        <div className={styles.inline}>
          <button
            type="button"
            className={styles.linkButton}
            onClick={() => setRecovery((r) => !r)}
            aria-expanded={recovery}
          >
            Esqueci minha senha
          </button>
        </div>
        {recovery && (
          <p className={styles.notice} role="status">
            Nesta demonstração não há recuperação de senha. Em produção, a troca é feita por pedido, com um link enviado
            ao e-mail cadastrado.
          </p>
        )}

        <button type="submit" className={styles.submit} disabled={busy}>
          {busy ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </AuthShell>
  );
}
