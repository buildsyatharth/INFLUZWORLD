"use client";

const ITEMS = [
  "Creators × Freelancers × Brands",
  "48-Hour Video Edits",
  "Protected Escrow",
  "All Freelance Categories",
  "No Agency Markups",
] as const;

export default function MarqueeBand() {
  const repeated = [...ITEMS, ...ITEMS];

  return (
    <div
      className="relative overflow-hidden border-y-2 border-[#0E1117] bg-[#2EF2C9] py-4"
      aria-label="Platform highlights"
    >
      <div className="iw-marquee flex w-max items-center">
        {repeated.map((label, idx) => (
          <div key={`${label}-${idx}`} className="flex shrink-0 items-center gap-8 pr-8">
            <span className="whitespace-nowrap text-sm font-bold uppercase tracking-[0.14em] text-[#0E1117] md:text-base">
              {label}
            </span>
            <span
              className="h-2.5 w-2.5 rounded-full border-2 border-[#0E1117]"
              style={{ backgroundColor: idx % 2 === 0 ? "#082567" : "#0E1117" }}
              aria-hidden="true"
            />
          </div>
        ))}
      </div>

      <style>{`
        .iw-marquee {
          animation: iw-marquee-scroll 28s linear infinite;
        }
        .iw-marquee:hover {
          animation-play-state: paused;
        }
        @keyframes iw-marquee-scroll {
          from { transform: translate3d(0, 0, 0); }
          to { transform: translate3d(-50%, 0, 0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .iw-marquee {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
