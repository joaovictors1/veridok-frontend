"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthShell } from "@/components/layout/auth-shell";
import styles from "../components/auth-form.module.css";
import { confirmEmail, INCOMPLETE_LINK } from "../session";

/** Opened from the link sent to the new address. It waits for a click because mail scanners open links by themselves. */
export function ClientConfirmEmailView({ token }: { token: string }) {
  const [failure, setFailure] = useState(token ? "" : INCOMPLETE_LINK);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function confirm() {
    setFailure("");
    setBusy(true);
    try {
      await confirmEmail(token);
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
      title={done ? "E-mail confirmado" : "Confirmar novo e-mail"}
      description={done ? "Seu novo login já está valendo." : "Depois de confirmar, você entra com este e-mail."}
      footer={<Link href="/client/login">Ir para a entrada</Link>}
    >
      <p className={failure ? styles.failure : undefined} role="alert">
        {failure}
      </p>
      {!done && token && (
        <button type="button" className={styles.submit} disabled={busy} onClick={() => void confirm()}>
          {busy ? "Confirmando…" : "Confirmar e-mail"}
        </button>
      )}
    </AuthShell>
  );
}
