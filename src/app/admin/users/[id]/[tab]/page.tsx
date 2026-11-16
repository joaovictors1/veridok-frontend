import type { Metadata } from "next";
import { UserDetailView } from "@/features/admin/views/user-detail-view";

export const metadata: Metadata = { title: "Ficha do usuário" };

export default function Page() {
  return <UserDetailView />;
}
