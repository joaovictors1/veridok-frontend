import type { Metadata } from "next";
import { ClientLoginView } from "@/features/auth/views/client-login-view";

export const metadata: Metadata = { title: "Entrar" };

export default function Page() {
  return <ClientLoginView />;
}
