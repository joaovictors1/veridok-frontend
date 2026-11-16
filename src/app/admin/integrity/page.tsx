import type { Metadata } from "next";
import { IntegrityView } from "@/features/admin/views/integrity-view";

export const metadata: Metadata = { title: "Integridade de arquivos" };

export default function Page() {
  return <IntegrityView />;
}
