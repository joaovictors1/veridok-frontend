import type { Metadata } from "next";
import { CasesView } from "@/features/admin/views/cases-view";

export const metadata: Metadata = { title: "Casos" };

export default function Page() {
  return <CasesView />;
}
