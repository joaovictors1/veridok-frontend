import type { Metadata } from "next";
import { AuditExportView } from "@/features/admin/views/audit-export-view";

export const metadata: Metadata = { title: "Exportar auditoria" };

export default function Page() {
  return <AuditExportView />;
}
