export default function BrandComingSoonPanel() {
  return (
    <section className="ds-panel p-10 text-center ds-glow-section">
      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-saffron/10 text-saffron">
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
      <h2 className="ds-section-head">Brand dashboard is coming soon</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-dashboard-text-muted">
        We&apos;ll notify you when brand campaigns go live.
      </p>
    </section>
  );
}
