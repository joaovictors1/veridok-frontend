import type { Metadata } from "next";
import { safeNext } from "@/features/auth/session";
import { ClientLoginView } from "@/features/auth/views/client-login-view";

export const metadata: Metadata = { title: "Entrar" };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  return <ClientLoginView next={safeNext((await searchParams).next)} />;
}
