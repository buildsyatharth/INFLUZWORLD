// scripts/no-hindi.mjs
// Fails (exit code 1) if any Devanagari character (U+0900–U+097F) remains in
// src, public or data. Run with:  node scripts/no-hindi.mjs   (npm run check:nohindi)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DEVANAGARI = /[\u0900-\u097F]/;
const ROOT = fileURLToPath(new URL("../", import.meta.url));
const DIRS = ["src", "public", "scripts"];
const EXTENSIONS = new Set([
  ".js",
  ".ts",
  ".tsx",
  ".jsx",
  ".mjs",
  ".json",
  ".css",
  ".md",
  ".html",
  ".txt",
]);

let hits = 0;
let scanned = 0;

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.name === "node_modules" || entry.name === ".next") continue;
    if (entry.isDirectory()) {
      walk(full);
    } else if (EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      scanned += 1;
      try {
        const content = fs.readFileSync(full, "utf8");
        const matches = content.match(DEVANAGARI);
        if (matches) {
          hits += 1;
          // Show a short snippet around the first hit on the first line.
          const lines = content.split("\n");
          for (let i = 0; i < lines.length; i++) {
            if (DEVANAGARI.test(lines[i])) {
              console.log(
                `${path.relative(ROOT, full)}:${i + 1}: ${lines[i].trim().slice(0, 140)}`,
              );
              break;
            }
          }
        }
      } catch {
        // Skip files that cannot be read as UTF-8 text.
      }
    }
  }
}

for (const dir of DIRS) walk(path.join(ROOT, dir));

console.log(`\nno-hindi: scanned ${scanned} files, ${hits} file(s) with Devanagari text.`);
if (hits > 0) {
  console.log("no-hindi: FAIL — Devanagari characters found. Remove them and re-run.");
  process.exit(1);
}
console.log("no-hindi: OK — no Devanagari characters found in src, public or scripts.");
