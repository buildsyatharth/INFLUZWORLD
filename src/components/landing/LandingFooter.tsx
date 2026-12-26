"use client";

import Image from "next/image";
import Link from "next/link";
import { Copy, Mail, MapPin } from "lucide-react";
import { SOCIAL_ICONS } from "@/components/shared/social-icons";
import { useToast } from "@/components/ui/ToastStack";

const PLATFORM_LINKS = [
  { label: "The Math", href: "/#the-math" },
  { label: "Marketplace", href: "/#marketplace" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Team", href: "/#team" },
  { label: "FAQ", href: "/#faq" },
  { label: "Join Now", href: "/auth" },
] as const;

const LEGAL_LINKS = [
  { label: "Terms of Service", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Escrow & Refund Policy", href: "/escrow-policy" },
  { label: "Creator & Freelancer Guidelines", href: "/terms#guidelines" },
] as const;

export default function LandingFooter() {
  const { pushToast } = useToast();

  const copyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      pushToast({
        title: "Email copied",
        description: email,
        variant: "mint",
      });
    } catch {
      pushToast({
        title: email,
        description: "Copy failed—click mailto to open your email app.",
        variant: "info",
      });
    }
  };

  return (
    <footer className="border-t-2 border-[var(--iw-border)] bg-[var(--iw-bg)] px-6 py-16 text-[var(--iw-text)] md:px-10">
      <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand Column */}
        <div className="space-y-4">
          <Link href="/" className="group inline-flex items-center gap-3">
            <Image
              src="/logo.png"
              alt="InfluZWorld logo"
              width={40}
              height={40}
              className="h-10 w-10 rounded-xl border border-[var(--iw-border)] bg-black p-1 object-contain transition-transform duration-200 group-hover:scale-105"
            />
            <span className="text-lg font-bold tracking-[-0.03em] text-[var(--iw-text)]">
              InfluZWorld
            </span>
          </Link>
          <p className="max-w-[28ch] text-sm leading-relaxed text-[var(--iw-muted)]">
            Direct marketplace for Creators, Freelancers &amp; Brands.
          </p>
          <p className="pt-2 text-xs text-[var(--iw-muted)] opacity-80">
            © 2026 InfluZWorld. All rights reserved.
          </p>
        </div>

        {/* Platform Column */}
        <div>
          <h3 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[var(--iw-accent-text)]">
            Platform
          </h3>
          <ul className="mt-4 space-y-2.5">
            {PLATFORM_LINKS.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="text-sm font-medium text-[var(--iw-muted)] transition-colors hover:text-[var(--iw-accent-text)]"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Legal Column */}
        <div>
          <h3 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[var(--iw-accent-text)]">
            Legal
          </h3>
          <ul className="mt-4 space-y-2.5">
            {LEGAL_LINKS.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="text-sm font-medium text-[var(--iw-muted)] transition-colors hover:text-[var(--iw-accent-text)]"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Column */}
        <div className="space-y-4">
          <h3 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[var(--iw-accent-text)]">
            Contact
          </h3>
          <ul className="space-y-2.5 text-sm text-[var(--iw-muted)]">
            {(["hello@influzworld.com", "support@influzworld.com"] as const).map(
              (email, idx) => (
                <li key={email} className="flex items-center gap-2">
                  <Mail
                    className={`h-4 w-4 shrink-0 ${
                      idx === 0 ? "text-[var(--iw-accent-text)]" : "text-[var(--iw-text)]"
                    }`}
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                  <a
                    href={`mailto:${email}`}
                    className="transition-colors hover:text-[var(--iw-accent-text)]"
                  >
                    {email}
                  </a>
                  <button
                    type="button"
                    onClick={() => void copyEmail(email)}
                    aria-label={`Copy ${email}`}
                    className="rounded p-0.5 text-[var(--iw-muted)] transition-colors hover:text-[var(--iw-accent-text)]"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              )
            )}
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-[var(--iw-accent-text)]" strokeWidth={2.2} aria-hidden="true" />
              <span>India</span>
            </li>
          </ul>
          <div className="flex items-center gap-2.5 pt-1" aria-label="Social links">
            {SOCIAL_ICONS.map((icon) => (
              <button
                key={icon.name}
                type="button"
                aria-label={icon.ariaLabel}
                onClick={() =>
                  pushToast({
                    title: `${icon.ariaLabel} coming soon`,
                    description: "Official @influzworld social handle launching shortly.",
                    variant: "info",
                    durationMs: 2400,
                  })
                }
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[var(--iw-border)] bg-[var(--iw-surface)] text-[var(--iw-muted)] transition-all hover:-translate-y-0.5 hover:border-[#2EF2C9] hover:text-[var(--iw-accent-text)]"
              >
                {icon.svg}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
