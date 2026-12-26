import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import LandingNav from "@/components/landing/LandingNav";
import LandingFooter from "@/components/landing/LandingFooter";

type LegalSection = {
  id?: string;
  heading: string;
  body: string;
};

type LegalPageShellProps = {
  badge: string;
  title: string;
  accent: string;
  updated: string;
  intro: string;
  sections: readonly LegalSection[];
};

export default function LegalPageShell({
  badge,
  title,
  accent,
  updated,
  intro,
  sections,
}: LegalPageShellProps) {
  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--iw-bg)] text-[var(--iw-text)]">
      <LandingNav />
      <main className="px-6 py-16 md:px-10 md:py-24">
        <div className="mx-auto max-w-[860px]">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border-2 border-[var(--iw-border)] bg-[var(--iw-surface)] px-4 py-1.5 text-xs font-bold text-[var(--iw-text)] transition-all hover:border-[#2EF2C9] hover:text-[var(--iw-accent-text)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
            Back to home
          </Link>

          <div className="mt-8">
            <span className="inline-block rounded-full border-2 border-[#2EF2C9] bg-[var(--iw-surface)] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--iw-accent-text)] shadow-[2px_2px_0px_#082567]">
              {badge}
            </span>
            <h1 className="mt-4 text-[clamp(2.2rem,5vw,3.6rem)] font-bold leading-[1.04] tracking-[-0.04em] text-[var(--iw-text)]">
              {title}{" "}
              <span className="font-serif font-medium italic text-[var(--iw-accent-text)]">
                {accent}
              </span>
            </h1>
            <p className="mt-3 font-mono text-xs text-[var(--iw-muted)]">
              Last updated: {updated}
            </p>
            <p className="mt-6 text-base leading-relaxed text-[var(--iw-muted)]">
              {intro}
            </p>
          </div>

          <div className="mt-10 space-y-6">
            {sections.map((section) => (
              <section
                key={section.heading}
                id={section.id}
                className="rounded-[24px] border-2 border-[var(--iw-border)] bg-[var(--iw-surface)] p-7 shadow-[4px_4px_0px_var(--iw-shadow-neutral)]"
              >
                <h2 className="text-xl font-bold tracking-[-0.02em] text-[var(--iw-text)]">
                  {section.heading}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--iw-muted)] md:text-base">
                  {section.body}
                </p>
              </section>
            ))}
          </div>
        </div>
      </main>
      <LandingFooter />
    </div>
  );
}
