"use client";

import { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";

const SPRING_CONFIG = {
  stiffness: 220,
  damping: 22,
  mass: 0.6,
};

export type GlassCardProps = {
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
  maxTilt?: number;
  glareColor?: string;
  style?: React.CSSProperties;
};

/**
 * Reusable frosted-glass surface with top specular edge and cursor-tracking 3D tilt.
 */
export default function GlassCard({
  children,
  className = "",
  contentClassName = "",
  maxTilt = 9,
  glareColor = "rgba(140, 198, 197, 0.22)",
  style,
}: GlassCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion() ?? false;

  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const glareOpacity = useMotionValue(0);

  const smoothX = useSpring(pointerX, SPRING_CONFIG);
  const smoothY = useSpring(pointerY, SPRING_CONFIG);
  const smoothGlare = useSpring(glareOpacity, { stiffness: 180, damping: 24 });

  const rotateY = useTransform(smoothX, [0, 1], [-maxTilt, maxTilt]);
  const rotateX = useTransform(smoothY, [0, 1], [maxTilt, -maxTilt]);

  const glareX = useTransform(smoothX, (v) => `${v * 100}%`);
  const glareY = useTransform(smoothY, (v) => `${v * 100}%`);
  const glareBackground = useMotionTemplate`radial-gradient(340px circle at ${glareX} ${glareY}, ${glareColor}, transparent 68%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    const y = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);
    pointerX.set(x);
    pointerY.set(y);
    glareOpacity.set(1);
  };

  const handleMouseLeave = () => {
    pointerX.set(0.5);
    pointerY.set(0.5);
    glareOpacity.set(0);
  };

  return (
    <div style={{ perspective: 1100 }} className="h-full">
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX: reducedMotion ? 0 : rotateX,
          rotateY: reducedMotion ? 0 : rotateY,
          transformStyle: "preserve-3d",
          ...style,
        }}
        className={`group relative h-full overflow-hidden rounded-2xl border border-[#577F9C]/25 bg-white/5 backdrop-blur-md shadow-[0_20px_54px_rgba(19,26,36,0.45)] transition-colors duration-300 hover:border-[#8CC6C5]/45 ${className}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F2C8F7]/45 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[0.08] via-transparent to-transparent"
        />
        {!reducedMotion && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: glareBackground,
              opacity: smoothGlare,
            }}
          />
        )}
        <div
          className={`relative z-10 flex h-full flex-col ${contentClassName}`}
          style={{ transform: reducedMotion ? undefined : "translateZ(24px)" }}
        >
          {children}
        </div>
      </motion.div>
    </div>
  );
}
