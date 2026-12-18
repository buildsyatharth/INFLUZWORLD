export default function BrandComingSoonPanel() {
  return (
    <section className="rounded-2xl border border-slate-200 dark:border-[#242832] bg-slate-50 dark:bg-[#11131A] p-10 text-center">
      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-sapphire/10 text-sapphire-600 dark:text-sapphire-400">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 3v18h18V3H3z" />
          <path d="M3 9h18" />
        </svg>
      </div>
      <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
        Brand dashboard is coming soon
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
        We&apos;ll notify you when brand campaigns go live.
      </p>
    </section>
  );
}
