import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { repos } from "@/lib/repo";
import DashboardShell from "@/components/dashboard/DashboardShell";
import DashboardLoading from "@/app/dashboard/loading";

async function FreelancerContent() {
  const session = await getSessionUser();
  if (!session) redirect("/auth?tab=login");

  const user = await repos.users.get(session.id);
  const name = user?.name ?? user?.displayName ?? "Siddharth Nair";

  return (
    <DashboardShell
      user={{ id: session.id, name, role: session.role }}
      role="freelancer"
    />
  );
}

export default function FreelancerDashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <FreelancerContent />
    </Suspense>
  );
}
