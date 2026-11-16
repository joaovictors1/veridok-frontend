import type { Metadata } from "next";
import { ClientShell } from "@/components/layout/client-shell";

export const metadata: Metadata = {
  title: { default: "Área do Cliente", template: "%s — Área do Cliente — Veridok" },
};

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return <ClientShell>{children}</ClientShell>;
}
