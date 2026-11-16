import type { Metadata } from "next";
import { MemberDetailView } from "@/features/admin/views/member-detail-view";

export const metadata: Metadata = { title: "Membro da equipe" };

export default function Page() {
  return <MemberDetailView />;
}
