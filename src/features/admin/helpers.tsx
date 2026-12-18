import Link from "next/link";
import { NAV_FORWARD } from "@/lib/view-transitions";
import type { DemoStore } from "@/store/demo-store";
import styles from "./helpers.module.css";

/** Cases the current admin profile may see (experts only see their own). */
export function visibleCases(store: DemoStore) {
  return store.session.role === "expert"
    ? store.db.cases.filter((c) => c.expert === store.session.actor)
    : store.db.cases;
}

export function visibleReports(store: DemoStore) {
  if (store.session.role !== "expert") return store.db.reports;
  // An expert sees the reports they issued and every report of their areas, which they may review.
  const areas = store.currentMember()?.areas ?? [];
  return store.db.reports.filter((r) => r.expert === store.session.actor || areas.includes(store.areaOfCase(r.caseId)));
}

/** Links to the user's record when the profile may open it, plain text otherwise. */
export function UserLink({ store, userId }: { store: DemoStore; userId: string }) {
  const user = store.user(userId);
  if (!user) return <>—</>;
  return store.can("view.users") ? (
    <Link className={styles.link} href={`/admin/users/${user.id}/data`} transitionTypes={[NAV_FORWARD]}>
      {user.name}
    </Link>
  ) : (
    <>{user.name}</>
  );
}

export function CaseLink({ store, caseId }: { store: DemoStore; caseId: string }) {
  return store.can("view.cases") && store.caseById(caseId) ? (
    <Link className={`${styles.link} mono`} href={`/admin/cases/${caseId}`} transitionTypes={[NAV_FORWARD]}>
      {caseId}
    </Link>
  ) : (
    <span className="mono">{caseId}</span>
  );
}
