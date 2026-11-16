import type { Metadata } from "next";
import { AdminLoginView } from "@/features/auth/views/admin-login-view";

export const metadata: Metadata = { title: "Entrar" };

export default function Page() {
  return <AdminLoginView />;
}
