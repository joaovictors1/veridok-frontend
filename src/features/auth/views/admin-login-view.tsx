"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { AuthShell } from "@/components/layout/auth-shell";
import { ROLE_LABELS } from "@/lib/constants";
import { useDemoStore } from "@/store/use-demo-store";
import type { Role } from "@/types/domain";
import { AuthField, AuthSelect, PasswordField } from "../components/auth-field";
import { isEmail } from "../validation";
import styles from "../components/auth-form.module.css";

type Errors = Partial<Record<"email" | "password", string>>;
const ROLE_OPTIONS = (Object.keys(ROLE_LABELS) as Role[]).map((r) => [r, ROLE_LABELS[r]] as const);

export function AdminLoginView() {
  const router = useRouter();
  const store = useDemoStore();
  const [errors, setErrors] = useState<Errors>({});
  const [role, setRole] = useState<Role>("owner");
  const [busy, setBusy] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const found: Errors = {};
    const email = String(data.get("email") ?? "");
    if (!email.trim()) found.email = "Informe seu e-mail corporativo.";
    else if (!isEmail(email)) found.email = "Informe um e-mail válido.";
    if (!String(data.get("password") ?? "")) found.password = "Informe sua senha.";
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setBusy(true);
    store.setRole(role);
    router.push("/admin/overview");
  }

  return (
    <AuthShell
      variant="admin"
      title="Entrar no painel"
      description="Área restrita à equipe da Veridok."
      footer="Não há cadastro público. Novos membros entram por convite enviado pelo Admin, que define o perfil de acesso."
    >
      <form onSubmit={handleSubmit} noValidate>
        <AuthField label="E-mail corporativo" name="email" type="email" autoComplete="username" error={errors.email} />
        <PasswordField label="Senha" name="password" autoComplete="current-password" error={errors.password} />
        <AuthSelect
          label="Entrar como (apenas demonstração)"
          name="role"
          options={ROLE_OPTIONS}
          value={role}
          onChange={(v) => setRole(v as Role)}
        />
        <button type="submit" className={styles.submit} disabled={busy}>
          {busy ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </AuthShell>
  );
}
