'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface JoinButtonProps {
  /** Button label (e.g. "Join Influzworld") */
  label: string;
  /** Navigation target (href or hash anchor) */
  to: string;
  /** text-indent compensation, equal to the button's letter-spacing so the
      visible label (not the trailing letter-spacing gap) is centered */
  textIndent?: string;
  /** Extra CSS classes (applied after base classes) */
  className?: string;
  /** Inline styles (highest specificity; use for per-instance overrides) */
  style?: React.CSSProperties;
  /** Button variant: 'outline' (transparent fill) or 'filled' (cream fill, dark text). */
  variant?: "outline" | "filled";
}

const JOIN_BUTTON_BASE =
  'inline-flex items-center justify-center gap-2 min-h-[48px] rounded-2xl border border-current transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2';

const JOIN_BUTTON_VARIANT_OUTLINE = "bg-transparent text-current";

const JOIN_BUTTON_VARIANT_FILLED = "bg-[#F6F3EE] text-[#0B0B0C]";

export function JoinButton({
  label,
  to,
  textIndent = "0.22em",
  className,
  style,
  variant = "outline",
}: JoinButtonProps) {
  const router = useRouter();

  const navigate = (href: string) => {
    if (href.startsWith("#")) {
      void document.getElementById(href.slice(1))?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    } else {
      router.push(href);
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    navigate(to);
  };

  const variantClass =
    variant === "filled" ? JOIN_BUTTON_VARIANT_FILLED : JOIN_BUTTON_VARIANT_OUTLINE;

  return (
    <Link
      href={to}
      onClick={handleClick}
      aria-label={label}
      className={[
        JOIN_BUTTON_BASE,
        variantClass,
        className,
      ].filter(Boolean).join(" ")}
      style={style}
    >
      {/* text-indent compensates for wide letter-spacing so the visible
          label (not the trailing letter-spacing gap) is centered in the box */}
      <span style={{ textIndent }}>{label}</span>
      <svg
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M13 7l5 5m0 0l-5 5m5-5H6" />
      </svg>
    </Link>
  );
}

export default JoinButton;
