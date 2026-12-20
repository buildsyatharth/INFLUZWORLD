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
        <div className="flex min-h-screen items-center justify-center bg-white dark:bg-[#0A0B0F]">
          <div className="flex h-12 w-12 animate-spin items-center justify-center rounded-full bg-sapphire-600 text-[10px] font-bold text-white">
            IW
          </div>
        </div>
      }
    >
      <DashboardGuard>{children}</DashboardGuard>
    </Suspense>
  );
}
