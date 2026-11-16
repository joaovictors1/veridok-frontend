import type { Metadata } from "next";
import { ReportsView } from "@/features/admin/views/reports-view";

export const metadata: Metadata = { title: "Laudos emitidos" };

export default function Page() {
  return <ReportsView />;
}
