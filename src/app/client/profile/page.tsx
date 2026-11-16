import type { Metadata } from "next";
import { ProfileView } from "@/features/client/views/profile-view";

export const metadata: Metadata = { title: "Meus dados" };

export default function Page() {
  return <ProfileView />;
}
