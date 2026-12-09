export const instant = false;

import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#0A0B0F] text-slate-900 dark:text-slate-100">
      <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden bg-surface dark:bg-[#0A0B0F]">
        <div className="absolute inset-0 bg-sapphire-500/10 blur-[120px] rounded-full -z-10 dark:bg-sapphire-500/5" />
        <div className="relative z-10 text-center px-4">
          <div className="max-w-4xl mx-auto">
            <span className="inline-block px-3 py-1 rounded-full bg-sapphire-500/10 dark:bg-sapphire-500/20 text-sapphire-500 dark:text-sapphire-400 text-xs font-medium mb-6 uppercase tracking-wider block">
              Connecting Freelancers, Creators & Brands
            </span>
            <h1 className="text-5xl md:text-7xl font-bold text-slate-900 dark:text-slate-100 mb-6 leading-tight">
              Build the Future Together.
            </h1>
            <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
              The platform where talent meets opportunity. Hire top freelancers, collaborate
              with creators, and grow your brand — all in one place.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/signup" className="flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-4 text-lg rounded-xl font-sans font-medium transition-all duration-200 bg-sapphire text-alabaster shadow-sapphire hover:bg-cyan hover:text-alabaster active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-sapphire focus-visible:ring-offset-2">
                Get Started
              </Link>
              <Link href="#" className="flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-4 text-lg rounded-xl font-sans font-medium transition-all duration-200 border border-champagne/40 text-alabaster hover:bg-alabaster/5 hover:text-cyan active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-sapphire focus-visible:ring-offset-2">
                Explore Talent
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
