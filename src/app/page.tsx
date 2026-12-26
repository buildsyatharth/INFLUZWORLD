export const instant = false;

import LandingNav from "@/components/landing/LandingNav";
import Hero from "@/components/landing/Hero";
import MarqueeBand from "@/components/landing/MarqueeBand";
import TheMath from "@/components/landing/TheMath";
import MarketplaceGrid from "@/components/landing/MarketplaceGrid";
import DemoProfilesSection from "@/components/landing/DemoProfilesSection";
import HowItWorks from "@/components/landing/HowItWorks";
import TeamSection from "@/components/landing/TeamSection";
import FaqSection from "@/components/landing/FaqSection";
import LandingFooter from "@/components/landing/LandingFooter";

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--iw-bg)] text-[var(--iw-text)]">
      <LandingNav />
      <main>
        <Hero />
        <MarqueeBand />
        <TheMath />
        <MarketplaceGrid />
        <DemoProfilesSection />
        <HowItWorks />
        <TeamSection />
        <FaqSection />
      </main>
      <LandingFooter />
    </div>
  );
}
