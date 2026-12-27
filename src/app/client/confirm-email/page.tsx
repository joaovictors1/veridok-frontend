import type { Metadata } from "next";
import { ClientConfirmEmailView } from "@/features/auth/views/client-confirm-email-view";

// The address carries a one-time token: no other site may receive it.
export const metadata: Metadata = { title: "Confirmar e-mail", referrer: "no-referrer" };

export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const { token } = await searchParams;
  return <ClientConfirmEmailView token={typeof token === "string" ? token : ""} />;
}
