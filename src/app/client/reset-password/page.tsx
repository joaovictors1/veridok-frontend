import type { Metadata } from "next";
import { ClientResetPasswordView } from "@/features/auth/views/client-reset-password-view";

// The address carries a one-time token: no other site may receive it.
export const metadata: Metadata = { title: "Criar nova senha", referrer: "no-referrer" };

export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const { token } = await searchParams;
  return <ClientResetPasswordView token={typeof token === "string" ? token : ""} />;
}
