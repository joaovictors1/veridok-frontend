import type { Metadata } from "next";
import { RequestsView } from "@/features/client/views/requests-view";

export const metadata: Metadata = { title: "Pedidos de alteração" };

export default function Page() {
  return <RequestsView />;
}
