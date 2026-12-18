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
  'iw-join-button inline-flex items-center justify-center gap-2 min-h-[48px] rounded-full border border-[#f7f3ec] bg-[#f7f3ec] text-[#0b0b0b] opacity-1 text-sm font-medium uppercase tracking-[0.2em] transition-[background-color,color,border-color,box-shadow] duration-300 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-[#b08968] focus-visible:outline-offset-[3px] hover:bg-[#b08968] hover:text-[#0b0b0b] hover:shadow-[0_0_0_1px_rgba(247,243,236,0.30),0_0_24px_rgba(247,243,236,0.45),0_0_56px_rgba(247,243,236,0.22)] focus-visible:bg-[#b08968] focus-visible:text-[#0b0b0b] focus-visible:shadow-[0_0_0_1px_rgba(247,243,236,0.30),0_0_24px_rgba(247,243,236,0.45),0_0_56px_rgba(247,243,236,0.22)] active:bg-[#b08968] active:text-[#0b0b0b]';

export function JoinButton({
  label,
  to,
  textIndent = "0.22em",
  className,
  style,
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

  return (
    <Link
      href={to}
      onClick={handleClick}
      aria-label={label}
      className={[JOIN_BUTTON_BASE, className].filter(Boolean).join(" ")}
      style={style}
    >
      {/* text-indent compensates for wide letter-spacing so the visible
          label (not the trailing letter-spacing gap) is centered in the box */}
      <span
        style={{
          textIndent,
          color: 'inherit',
          opacity: 1,
          fontSize: '14px',
          fontWeight: 500,
          textTransform: 'uppercase',
          letterSpacing: '0.2em',
        }}
      >
        {label}
      </span>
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
