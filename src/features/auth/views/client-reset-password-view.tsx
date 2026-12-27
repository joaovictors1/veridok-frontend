"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { AuthShell } from "@/components/layout/auth-shell";
import { PasswordField } from "../components/auth-field";
import styles from "../components/auth-form.module.css";
import { INCOMPLETE_LINK, resetPassword } from "../session";
import { PASSWORD_HINT, validatePassword } from "../validation";

/** Opened from the link sent by e-mail. */
export function ClientResetPasswordView({ token }: { token: string }) {
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});
  const [failure, setFailure] = useState(token ? "" : INCOMPLETE_LINK);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const password = String(data.get("password") ?? "");
    const refusal = validatePassword(password);
    const confirm = data.get("confirm") === password ? undefined : "As senhas não coincidem.";
    setErrors({ password: refusal, confirm });
    if (refusal || confirm) return;

    setFailure("");
    setBusy(true);
    try {
      await resetPassword(token, password);
      setDone(true);
    } catch (error) {
      setFailure((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      variant="client"
      title={done ? "Senha alterada" : "Criar nova senha"}
      description={done ? "Entre com a nova senha." : "Ela substitui a atual assim que você confirmar."}
      footer={<Link href="/client/login">Ir para a entrada</Link>}
    >
      {!done && (
        <form onSubmit={(e) => void handleSubmit(e)} noValidate>
          <PasswordField
            label="Nova senha"
            name="password"
            autoComplete="new-password"
            hint={PASSWORD_HINT}
            error={errors.password}
          />
          <PasswordField label="Confirmar senha" name="confirm" autoComplete="new-password" error={errors.confirm} />
          <p className={failure ? styles.failure : undefined} role="alert">
            {failure}
          </p>
          <button type="submit" className={styles.submit} disabled={busy}>
            {busy ? "Salvando…" : "Salvar nova senha"}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
