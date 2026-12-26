export default function DashboardLoading() {
  return (
    <div
      className="min-h-screen bg-[var(--iw-bg)] text-[var(--iw-text)]"
      aria-busy="true"
      aria-label="Loading dashboard"
    >
      {/* Top bar skeleton (sidebar closed by default) */}
      <div
        className="h-20 border-b-2 border-[#082567]/15 px-6 backdrop-blur-md dark:border-[#082567]/35 lg:px-8"
        style={{ backgroundColor: "var(--iw-nav-bg)" }}
      >
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="h-10 w-10 animate-pulse rounded-xl border-2 border-[var(--iw-border)] bg-[var(--iw-surface)]" />
            <div className="space-y-2">
              <div className="h-7 w-48 animate-pulse rounded-lg bg-[var(--iw-surface)]" />
              <div className="h-3 w-64 animate-pulse rounded bg-[var(--iw-surface)]/70" />
            </div>
          </div>
          <div className="h-10 w-36 animate-pulse rounded-full bg-[var(--iw-surface)]" />
        </div>
      </div>

      <main className="mx-auto max-w-[1440px] space-y-6 p-6 lg:p-8">
        <div className="grid grid-cols-12 gap-5 lg:gap-6">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="col-span-12 rounded-2xl border-2 border-[#082567]/20 bg-[var(--iw-surface)] p-5 dark:border-[#082567]/40 sm:col-span-6 lg:col-span-3"
            >
              <div className="h-3 w-24 animate-pulse rounded bg-[var(--iw-border)]" />
              <div className="mt-4 h-9 w-28 animate-pulse rounded-lg bg-[var(--iw-border)]/70" />
              <div className="mt-4 h-5 w-24 animate-pulse rounded-full bg-[var(--iw-surface-alt)]" />
            </div>
          ))}

          <div className="col-span-12 h-80 animate-pulse rounded-2xl border-2 border-[#082567]/20 bg-[var(--iw-surface)] dark:border-[#082567]/40 lg:col-span-8" />
          <div className="col-span-12 h-80 animate-pulse rounded-2xl border-2 border-[#082567]/20 bg-[var(--iw-surface)] dark:border-[#082567]/40 lg:col-span-4" />
        </div>
      </main>
    </div>
  );
}
