export const instant = false;

import SiteHeader from "@/components/home/SiteHeader";
import FrontpageHero from "@/components/frontpage/Hero";
import DiscoverMore from "@/components/frontpage/DiscoverMore";
import HowItWorks from "@/components/frontpage/HowItWorks";
import CreatorsEditors from "@/components/frontpage/CreatorsEditors";
import Brands from "@/components/frontpage/Brands";
import About from "@/components/frontpage/About";
import Journal from "@/components/frontpage/Journal";
import ClosingCTA from "@/components/frontpage/ClosingCTA";
import NewsletterFooter from "@/components/frontpage/NewsletterFooter";
import SignalMarquee from "@/components/frontpage/SignalMarquee";

import "@/components/home/theme.css";
import "@/components/frontpage/aesthetics.css";

export default function LandingPage() {
  return (
    <div className="home-root">
      <SiteHeader />
      <FrontpageHero />
      <DiscoverMore />
      <HowItWorks />
      <CreatorsEditors />
      <Brands />
      <SignalMarquee variant="hero" />
      <About />
      <Journal />
      <SignalMarquee variant="ribbon" />
      <ClosingCTA />
      <NewsletterFooter />
    </div>
  );
}
