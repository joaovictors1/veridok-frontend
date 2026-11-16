import type { Metadata } from "next";
import { AccessLogView } from "@/features/admin/views/access-log-view";

export const metadata: Metadata = { title: "Registro de acessos" };

export default function Page() {
  return <AccessLogView />;
}
