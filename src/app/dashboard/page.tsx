import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { dashboardRoleFor } from "@/lib/roles";
import { repos } from "@/lib/repo";
import DashboardShell from "@/components/dashboard/DashboardShell";

async function DashboardContent() {
  const session = await getSessionUser();
  if (!session) redirect("/auth?tab=login");

  const user = await repos.users.get(session.id);
  const name = user?.name ?? user?.displayName ?? "there";

  return (
    <DashboardShell
      user={{ id: session.id, name, role: session.role }}
      role={dashboardRoleFor(session.role)}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#0E1117]">
          <div className="flex h-12 w-12 animate-spin items-center justify-center rounded-full border-2 border-[#2EF2C9] bg-[#082567] text-[10px] font-bold text-[#F4F7FA]">
            IZ
          </div>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
