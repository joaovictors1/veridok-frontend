import type { Metadata } from "next";
import { ChangeRequestsView } from "@/features/admin/views/change-requests-view";

export const metadata: Metadata = { title: "Pedidos de alteração" };

export default function Page() {
  return <ChangeRequestsView />;
}
