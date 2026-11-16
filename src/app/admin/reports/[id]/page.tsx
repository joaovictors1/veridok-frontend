import type { Metadata } from "next";
import { ReportDetailView } from "@/features/admin/views/report-detail-view";

export const metadata: Metadata = { title: "Laudo" };

export default function Page() {
  return <ReportDetailView />;
}
