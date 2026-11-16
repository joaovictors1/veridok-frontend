import type { Metadata } from "next";
import { FinanceView } from "@/features/admin/views/finance-view";

export const metadata: Metadata = { title: "Financeiro" };

export default function Page() {
  return <FinanceView />;
}
