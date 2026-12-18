import Link from "next/link";
import type { ReactNode } from "react";

import SiteHeader from "@/components/home/SiteHeader";
import SignalMarquee from "@/components/frontpage/SignalMarquee";
import AuroraBackdrop, {
  type AuroraHue,
  type AuroraPlacement,
} from "@/components/shared/AuroraBackdrop";
import { SOCIAL_ICONS } from "@/components/shared/social-icons";

import "./aurora.css";

type PublicShellProps = {
  children: ReactNode;
  hues?: AuroraHue[];
  placements?: AuroraPlacement[];
  intensity?: number;
  ribbon?: boolean;
};

export default function PublicShell({
  children,
  hues = ["indigo", "teal", "rose"],
  placements = ["top-left", "bottom-right", "center"],
  intensity = 0.34,
  ribbon = true,
}: PublicShellProps) {
  return (
    <div className="public-shell">
      <SiteHeader />
      <AuroraBackdrop
        hues={hues}
        placements={placements}
        intensity={intensity}
      />
      <main className="public-shell__content">
        <div className="public-shell__main">{children}</div>
        {ribbon && <SignalMarquee variant="ribbon" />}
      </main>
      <footer className="public-shell__footer">
        <Link href="/" className="public-shell__wordmark">
          Influzworld
        </Link>
        <div className="public-shell__footer-links">
          <Link href="/" className="public-shell__footer-link">
            Back to home
          </Link>
          <Link href="/campaigns" className="public-shell__footer-link">
            Campaigns
          </Link>
          <Link href="/creators" className="public-shell__footer-link">
            Creators
          </Link>
          <div className="public-shell__socials" aria-label="Social links">
            {SOCIAL_ICONS.map((icon) => (
              <a key={icon.name} href="#" className="public-shell__social" aria-label={icon.ariaLabel}>
                {icon.svg}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
