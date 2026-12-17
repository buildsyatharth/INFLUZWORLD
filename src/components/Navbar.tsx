"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { getActiveUser, setActiveUser, type UserProfile } from "@/lib/frontendStore";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setUser(getActiveUser()), 0);
    return () => clearTimeout(timer);
  }, [pathname]);

  const handleLogout = () => {
    setActiveUser(null);
    setUser(null);
    router.push("/");
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/dashboard/brand", label: "Brand Dashboard" },
    { href: "/dashboard/studio", label: "Production Studio" },
    { href: "/dashboard/escrow", label: "Escrow & Payouts" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b hairline-border bg-obsidian-950/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="group flex items-center gap-3">
          <span className="h-2 w-2 rotate-45 border border-champagne-400 bg-champagne-400/20 transition-transform duration-300 group-hover:rotate-90" />
          <div>
            <span className="font-serif text-2xl tracking-[0.26em] text-ivory">
              INFLUZWORLD
            </span>
            <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-champagne-400">
              Brands • Creators • Freelancers
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {navLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`py-1.5 text-xs uppercase tracking-[0.18em] transition ${
                  active
                    ? "border-b border-champagne-400 text-champagne-400"
                    : "text-slateMuted hover:text-ivory"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="hidden border hairline-border px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-champagne-300 sm:inline-block">
                {user.role} • {user.name}
              </span>
              <button
                onClick={handleLogout}
                className="border hairline-border px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider text-slateMuted hover:text-ivory"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/auth"
                className="px-3 py-2 text-xs uppercase tracking-[0.18em] text-slateMuted hover:text-ivory"
              >
                Log In
              </Link>
              <Link
                href="/auth?tab=signup"
                className="border border-champagne-400 bg-champagne-400/15 px-4 py-2 text-xs uppercase tracking-[0.18em] text-champagne-300 transition hover:bg-champagne-400 hover:text-obsidian-950"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="flex overflow-x-auto border-t hairline-border px-4 py-2 md:hidden">
        {navLinks.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`whitespace-nowrap px-3 py-1 text-[11px] uppercase tracking-wider ${
              pathname === item.href ? "text-champagne-400" : "text-slateMuted"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </header>
  );
}