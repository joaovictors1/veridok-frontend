import type { Metadata } from "next";
import { NewCaseView } from "@/features/client/views/new-case-view";

export const metadata: Metadata = { title: "Enviar novo caso" };

export default function Page() {
  return <NewCaseView />;
}
