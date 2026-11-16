import { redirect } from "next/navigation";

export default function ChangeRequestsIndexPage() {
  redirect("/admin/change-requests/pending");
}
