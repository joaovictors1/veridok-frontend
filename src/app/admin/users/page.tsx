import type { Metadata } from "next";
import { UsersView } from "@/features/admin/views/users-view";

export const metadata: Metadata = { title: "Usuários" };

export default function Page() {
  return <UsersView />;
}
