import type { Metadata } from "next";
import { RequestsView } from "@/features/client/views/requests-view";

export const metadata: Metadata = { title: "Meus pedidos" };

export default function Page() {
  return <RequestsView />;
}
