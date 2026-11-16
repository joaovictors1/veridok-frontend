import type { Metadata } from "next";
import { ClientRegisterView } from "@/features/auth/views/client-register-view";

export const metadata: Metadata = { title: "Criar conta" };

export default function Page() {
  return <ClientRegisterView />;
}
