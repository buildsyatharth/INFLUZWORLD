/**
 * scripts/generate-talent-media.ts — Generates local SVG portrait placeholders
 * and a manifest for the front page talent carousel.
 *
 * Each portrait is an editorial gradient circle with monogram initials on the
 * charcoal base colour, using a unique (hashed, deterministic) palette per
 * person. No stock photos, no hotlinked assets: everything is local under
 * public/media/talent/.
 *
 * Swapping in a real photo later means dropping a file with the same slug,
 * e.g. public/media/talent/aarav-patel.webp — the front page prefers the
 * photo and falls back to the SVG.
 *
 * Run:  npx tsx scripts/generate-talent-media.ts   (from the repo root)
 *       or: node scripts/seed-home-data.mjs  first, to refresh derived data.
 */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const CREATORS = JSON.parse(
  readFileSync(join(ROOT, "src", "data", "creators.json"), "utf8"),
) as { name: string }[];
const EDITORS = JSON.parse(
  readFileSync(join(ROOT, "src", "data", "editors.json"), "utf8"),
) as { name: string }[];
const OUT_DIR = join(ROOT, "public", "media", "talent");

// Editorial gradient pairs — muted, dark-warm tones so the cream monogram
// keeps at least 3:1 contrast (large text). Unique per person via name hash.
const PALETTES: [string, string][] = [
  ["#8F6B54", "#5C4634"], // bronze
  ["#6E6B63", "#3D3B36"], // slate
  ["#947A62", "#5E4C3C"], // terracotta slate
  ["#7A6B54", "#4A4030"], // muted ochre
  ["#6B6A60", "#3E3C34"], // warm gray
  ["#8D6E5C", "#514336"], // clay
  ["#7E7260", "#4B4438"], // olive charcoal
  ["#9A7B5E", "#624E39"], // sandy bronze
];

const BASE = "#0B0B0C";
const MONOGRAM = "#F6F3EE";
const STROKE = "#B08968";

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function djb2(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 33) ^ str.charCodeAt(i);
  }
  return hash >>> 0;
}

function svgPortrait({ initials: mono, c1, c2 }: { initials: string; c1: string; c2: string }): string {
  // Gradient id must be unique per document when several SVGs are inlined;
  // these are separate files so a fixed id is fine, but we salt it anyway.
  const salt = djb2(mono);
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
  <defs>
    <linearGradient id="g${salt}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c1}" />
      <stop offset="100%" stop-color="${c2}" />
    </linearGradient>
  </defs>
  <rect width="800" height="800" fill="${BASE}" />
  <circle cx="400" cy="400" r="330" fill="url(#g${salt})" stroke="${STROKE}" stroke-width="6" />
  <text x="400" y="425" font-family="Georgia, 'Times New Roman', serif" font-size="150" font-weight="bold" fill="${MONOGRAM}" text-anchor="middle" letter-spacing="4">${mono}</text>
</svg>
`;
}

function main(): void {
  mkdirSync(OUT_DIR, { recursive: true });

  const people = [
    ...CREATORS.map((p) => ({ ...p, kind: "creator" })),
    ...EDITORS.map((p) => ({ ...p, kind: "editor" })),
  ];

  const manifest: Record<string, string> = {};
  const slugs = new Set<string>();

  for (const person of people) {
    const slug = slugify(person.name);
    if (slugs.has(slug)) {
      throw new Error(`generate-talent-media: duplicate slug "${slug}" for ${person.name}`);
    }
    slugs.add(slug);

    const [c1, c2] = PALETTES[djb2(person.name) % PALETTES.length];
    writeFileSync(join(OUT_DIR, `${slug}.svg`), svgPortrait({ initials: initials(person.name), c1, c2 }));
    manifest[slug] = `/media/talent/${slug}.svg`;
  }

  writeFileSync(join(OUT_DIR, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");

  console.log(`generate-talent-media: ${people.length} portraits → ${OUT_DIR}`);
  console.log(`generate-talent-media: manifest.json written with ${Object.keys(manifest).length} entries`);
}

main();
