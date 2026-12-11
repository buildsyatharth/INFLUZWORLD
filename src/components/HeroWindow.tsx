"use client";

interface HeroWindowProps {
  id: string;
  image: string;
  imageAlt: string;
  headline: string;
  subhead: string;
  ctaLabel: string;
  ctaHref: string;
  imagePosition?: "left" | "right";
  delay?: number;
}

export function HeroWindow({
  id,
  image,
  imageAlt,
  headline,
  subhead,
  ctaLabel,
  ctaHref,
  imagePosition = "right",
  delay = 0,
}: HeroWindowProps) {
  const isLeft = imagePosition === "left";
  const slideClass = isLeft ? "iw-slide-in-left" : "iw-slide-in-right";

  return (
    <section
      id={id}
      className={`relative z-10 w-full flex flex-col md:flex-row items-center overflow-hidden iw-animate-fade-in-up iw-delay-${Math.min(delay, 500)}`}
      style={{
        transform: "translateY(30px)",
        opacity: 0,
      }}
    >
      <div className={`absolute -inset-4 iw-animate-morph-slow bg-sapphire-500/5 dark:bg-sapphire-500/2 rounded-[38%_62%_54%_46%_/_52%_48%_52%_48%] blur-[120px] pointer-events-none -z-10 ${isLeft ? "-left-20" : "-right-20"}`} />
      <div className={`w-full md:w-1/2 flex flex-col justify-center p-6 md:p-16 text-center md:text-left ${slideClass} iw-delay-100`}>
        <span className="inline-block px-4 py-1.5 rounded-full bg-sapphire-500/10 dark:bg-sapphire-500/20 border border-sapphire-500/20 dark:border-sapphire-500/30 text-sapphire-500 dark:text-sapphire-400 text-xs font-semibold uppercase tracking-widest mb-6 iw-animate-fade-in iw-delay-200 block">
          Connecting Talent &amp; Opportunity
        </span>
        <h2 className="text-4xl md:text-6xl font-bold text-slate-900 dark:text-white mb-6 leading-tight iw-animate-fade-in iw-delay-300">
          {headline}
        </h2>
        <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 mb-10 max-w-xl mx-auto md:mx-0 leading-relaxed iw-animate-fade-in iw-delay-400">
          {subhead}
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center iw-animate-scale-in iw-delay-500">
          <a
            href={ctaHref}
            className="inline-flex items-center justify-center gap-2 px-10 py-4 text-lg font-medium transition-all duration-300 bg-sapphire text-white rounded-2xl shadow-sapphire-lg hover:bg-cyan hover:text-white hover:shadow-cyan active:scale-[0.96] focus:outline-none focus-visible:ring-2 focus-visible:ring-sapphire focus-visible:ring-offset-2 iw-hover-scale iw-pulse-soft"
          >
            {ctaLabel}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-4 h-4 transition-transform group-hover:translate-x-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </a>
        </div>
      </div>
      <div className="w-full md:w-1/2 relative h-72 md:h-auto min-h-[320px] iw-image-border iw-image-glow">
        <div className="absolute inset-0 bg-gradient-to-b from-white/60 dark:from-white/10 via-transparent to-white/40 dark:to-white/20 pointer-events-none" />
        <img
          src={image}
          alt={imageAlt}
          className={`w-full h-full object-cover iw-float transition-transform duration-700 ${isLeft ? "order-1 md:order-1" : "order-2 md:order-2"} bg-white/5 dark:bg-white/5`}
          loading="eager"
          decoding="async"
        />
      </div>
    </section>
  );
}
