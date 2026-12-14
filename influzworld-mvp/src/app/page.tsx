export const instant = false;

import HomeHeader from "@/components/home/HomeHeader";
import HomeHero from "@/components/home/HomeHero";
import HomeIntro from "@/components/home/HomeIntro";
import HomeProcess from "@/components/home/HomeProcess";
import HomeTalent from "@/components/home/HomeTalent";
import HomeDivider from "@/components/home/HomeDivider";
import HomeJournal from "@/components/home/HomeJournal";
import HomeCTA from "@/components/home/HomeCTA";
import HomeFooter from "@/components/home/HomeFooter";

import "@/components/home/theme.css";

export default function LandingPage() {
  return (
    <div className="home-root">
      <HomeHeader />
      <HomeHero />
      <HomeIntro />
      <HomeProcess />
      <HomeTalent />
      <HomeDivider />
      <HomeJournal />
      <HomeCTA />
      <HomeFooter />
    </div>
  );
}
