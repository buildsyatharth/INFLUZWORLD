export const instant = false;

import SiteHeader from "@/components/home/SiteHeader";
import HomeHero from "@/components/home/HomeHero";
import HomeIntro from "@/components/home/HomeIntro";
import HomeProcess from "@/components/home/HomeProcess";
import HomeTalent from "@/components/home/HomeTalent";
import HomeJournal from "@/components/home/HomeJournal";
import HomeCTA from "@/components/home/HomeCTA";
import HomeFooter from "@/components/home/HomeFooter";

import "@/components/home/theme.css";

export default function LandingPage() {
  return (
    <div className="home-root">
      <SiteHeader />
      <HomeHero />
      <HomeIntro />
      <HomeProcess />
      <HomeTalent />
      <HomeJournal />
      <HomeCTA />
      <HomeFooter />
    </div>
  );
}
