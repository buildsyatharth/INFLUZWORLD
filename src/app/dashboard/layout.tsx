import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import "@/components/dashboard/dashboard-theme.css";

async function DashboardGuard({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/auth?tab=login");
  return <>{children}</>;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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
      <DashboardGuard>{children}</DashboardGuard>
    </Suspense>
  );
}
