"use client";

import Link from "next/link";

interface WorkItem {
  id: string;
  image: string;
  imageAlt: string;
  title: string;
  category: string;
  href: string;
}

const workItems: WorkItem[] = [
  {
    id: "work-1",
    image: "/images/creator-workspace.svg",
    imageAlt: "Creator editing video at professional workspace",
    title: "Creator Workspace",
    category: "Video Production",
    href: "/campaigns",
  },
  {
    id: "work-2",
    image: "/images/brand-collaboration.svg",
    imageAlt: "Brand and creator strategic collaboration",
    title: "Brand Collaboration",
    category: "Partnerships",
    href: "/campaigns",
  },
  {
    id: "work-3",
    image: "/images/video-editing.svg",
    imageAlt: "Professional video editing timeline",
    title: "Video Editing",
    category: "Post-Production",
    href: "/campaigns",
  },
  {
    id: "work-4",
    image: "/images/freelancer-portfolio.svg",
    imageAlt: "Freelancer portfolio showcase",
    title: "Freelancer Portfolio",
    category: "Design",
    href: "/signup",
  },
];

export function WorkShowcase() {
  return (
    <section className="py-24 px-6 dark:bg-gradient relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-sapphire-500/10 rounded-full blur-[100px] -z-10 iw-animate-morph" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-champagne-500/10 rounded-full blur-[100px] -z-10 iw-animate-morph-slow" />

      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-20 iw-animate-fade-in-up iw-delay-100">
          <div className="flex items-center justify-center gap-3 mb-4 iw-animate-scale-in iw-delay-200">
            <div className="w-2 h-2 rounded-full bg-champagne-400 animate-pulse" />
            <span className="inline-block px-4 py-1.5 rounded-full bg-sapphire-500/10 dark:bg-sapphire-500/20 border border-sapphire-500/20 dark:border-sapphire-500/30 text-sapphire-500 dark:text-sapphire-400 text-xs font-semibold uppercase tracking-widest">
              Featured Work
            </span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-6 leading-tight iw-animate-fade-in-up iw-delay-300">
            Creator Economy in Action
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed iw-animate-fade-in iw-delay-400">
            Real work from creators, brands, and freelancers on InfluzWorld — from concept to delivery.
          </p>
        </div>

        <div className="iw-marquee-container mb-16 iw-animate-fade-in iw-delay-500">
          <div className="iw-marquee-track iw-animate-morph">
            {["CREATORS", "BRANDS", "FREELANCERS", "ESCROW", "CAMPAIGNS", "COLLABORATION", "PRODUCTION", "CREATORS", "BRANDS", "FREELANCERS", "ESCROW", "CAMPAIGNS"].map((label, i) => (
              <span key={i} className="iw-marquee-item text-xs uppercase font-bold tracking-widest text-slate-500 dark:text-slate-400">
                {label}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div
            className="lg:col-span-6 relative group overflow-hidden rounded-3xl border border-white/10 dark:border-white/10 bg-white/5 dark:bg-white/5 transition-all duration-500 iw-animate-scale-in iw-delay-600 hover:bg-white/10 dark:hover:bg-white/10"
          >
            <div className="relative h-80 overflow-hidden">
              <img
                src={workItems[0].image}
                alt={workItems[0].imageAlt}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.08] iw-float"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 dark:from-black/80 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-white text-xs font-bold uppercase tracking-widest mb-3 block iw-animate-fade-in iw-delay-700">
                  {workItems[0].category}
                </span>
                <h3 className="text-2xl font-bold text-white mb-3 iw-animate-fade-in-up iw-delay-800">
                  {workItems[0].title}
                </h3>
                <p className="text-white/70 text-sm mb-6 iw-animate-fade-in iw-delay-900">
                  Premium workspace setup for professional creator content production.
                </p>

                <Link
                  href={workItems[0].href}
                  className="inline-flex items-center gap-2 text-white font-bold text-xs uppercase tracking-widest hover:text-champagne-400 transition-colors"
                >
                  View Project →
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-3 h-3 transition-transform group-hover:translate-x-1"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-6">
            {workItems.slice(1).map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="relative group overflow-hidden rounded-2xl border border-white/10 dark:border-white/10 bg-white/5 dark:bg-white/5 transition-all duration-400 iw-hover-scale iw-animate-scale-in iw-delay-700 hover:border-sapphire-500/40 dark:hover:border-sapphire-500/40 hover:shadow-[0_20_40px_-10px_rgba(74,144,226,0.15)] dark:hover:shadow-[0_20_40px_-10px_rgba(74,144,226,0.25)]"
              >
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    className="w-full h-full object-cover transition-transform duration-600 group-hover:scale-[1.1]"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors duration-300" />
                </div>
                <div className="p-5">
                  <span className="text-[10px] font-bold text-sapphire-400 dark:text-sapphire-300 uppercase tracking-widest mb-2 block iw-animate-fade-in iw-delay-800">
                    {item.category}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 iw-animate-fade-in-up iw-delay-900">
                    {item.title}
                  </h3>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 dark:text-slate-400 iw-animate-fade-in iw-delay-1000">
                      Explore
                    </span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-3 h-3 text-sapphire-400 dark:text-sapphire-300 transition-transform group-hover:translate-x-1"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
