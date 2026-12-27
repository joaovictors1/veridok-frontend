"use client";

import { useState } from "react";
import { Button, useToast } from "@/components/ui";
import { startCheckout } from "../api/client-api";

/** Takes the client to the payment provider's page. */
export function PayButton({ caseId }: { caseId: string }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function pay() {
    setBusy(true);
    try {
      window.location.assign((await startCheckout(caseId)).url);
    } catch (error) {
      toast((error as Error).message, "warning");
      setBusy(false);
    }
  }

  return (
    <Button onClick={() => void pay()} busy={busy}>
      {busy ? "Abrindo…" : "Pagar agora"}
    </Button>
  );
}
