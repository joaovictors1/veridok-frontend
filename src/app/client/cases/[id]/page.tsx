import type { Metadata } from "next";
import { CaseDetailView } from "@/features/client/views/case-detail-view";

export const metadata: Metadata = { title: "Caso" };

export default function Page() {
  return <CaseDetailView />;
}
