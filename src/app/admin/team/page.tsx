import type { Metadata } from "next";
import { TeamView } from "@/features/admin/views/team-view";

export const metadata: Metadata = { title: "Peritos e equipe" };

export default function Page() {
  return <TeamView />;
}
