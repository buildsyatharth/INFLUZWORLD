export const instant = false;

import FrontpageHeader from "@/components/frontpage/Header";
import FrontpageHero from "@/components/frontpage/Hero";
import DiscoverMore from "@/components/frontpage/DiscoverMore";
import HowItWorks from "@/components/frontpage/HowItWorks";
import CreatorsEditors from "@/components/frontpage/CreatorsEditors";
import Brands from "@/components/frontpage/Brands";
import About from "@/components/frontpage/About";
import Journal from "@/components/frontpage/Journal";
import ClosingCTA from "@/components/frontpage/ClosingCTA";
import NewsletterFooter from "@/components/frontpage/NewsletterFooter";

import "@/components/home/theme.css";

export default function LandingPage() {
  return (
    <div className="home-root">
      <FrontpageHeader />
      <FrontpageHero />
      <DiscoverMore />
      <HowItWorks />
      <CreatorsEditors />
      <Brands />
      <About />
      <Journal />
      <ClosingCTA />
      <NewsletterFooter />
    </div>
  );
}
