import type { Metadata } from "next";
import { CasesView } from "@/features/client/views/cases-view";

export const metadata: Metadata = { title: "Meus casos" };

export default function Page() {
  return <CasesView />;
}
