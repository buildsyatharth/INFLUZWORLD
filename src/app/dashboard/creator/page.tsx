import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { repos } from "@/lib/repo";
import DashboardShell from "@/components/dashboard/DashboardShell";
import DashboardLoading from "@/app/dashboard/loading";

async function CreatorContent() {
  const session = await getSessionUser();
  if (!session) redirect("/auth?tab=login");

  const user = await repos.users.get(session.id);
  const name = user?.name ?? user?.displayName ?? "Rohan Verma";

  return (
    <DashboardShell
      user={{ id: session.id, name, role: session.role }}
      role="creator"
    />
  );
}

export default function CreatorDashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <CreatorContent />
    </Suspense>
  );
}
