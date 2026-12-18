"use client";

import Image from "next/image";
import { useState } from "react";

const SVG_PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'%3E%3Crect fill='%230e1230' width='200' height='200'/%3E%3C/svg%3E";

interface SmartImageProps {
  src: string;
  className?: string;
}

export function SmartImage({ src, className }: SmartImageProps) {
  const [jpgFailed, setJpgFailed] = useState(false);
  const [svgFailed, setSvgFailed] = useState(false);

  // Both failed -> show gradient fallback (no broken icon, no alt text)
  if (jpgFailed && svgFailed) {
    return (
      <div
        className={`absolute inset-0 w-full h-full bg-gradient-to-br from-[#0e1230] via-[#170f1f] to-[#0e1230] ${className ?? ""}`}
        aria-hidden="true"
      />
    );
  }

  // JPG failed -> show inline SVG placeholder
  if (jpgFailed) {
    return (
      <img
        src={SVG_PLACEHOLDER}
        alt=""
        className={`object-cover w-full h-full ${className ?? ""}`}
        onError={() => setSvgFailed(true)}
        aria-hidden="true"
        decoding="async"
      />
    );
  }

  // Default: load the JPG via next/image
  return (
    <Image
      src={src}
      alt=""
      fill
      sizes="100vw"
      priority
      unoptimized
      className={`object-cover ${className ?? ""}`}
      onError={() => setJpgFailed(true)}
      aria-hidden="true"
    />
  );
}
