// scripts/seed-home-data.mjs
// Re-runnable, idempotent seed for the front page data layer.
//
// Reads the ORIGINAL JSON in src/data/demo/ (never overwritten) and writes
// derived, validated data files into src/data/ consumed by src/lib/data.ts:
//
//   home.json, creators.json, editors.json, brands.json, campaigns.json,
//   journal.json, reviews.json
//
// Run:  node scripts/seed-home-data.mjs   (npm run seed:home)

import { mkdir, writeFile } from "node:fs/promises";

const ROOT = new URL("../", import.meta.url);
const DEMO = (name) => new URL(`src/data/demo/${name}`, ROOT);
const OUT = (name) => new URL(`src/data/${name}`, ROOT);

const demoCreators = await import(DEMO("creators.json"), {
  with: { type: "json" },
});
const demoUsers = await import(DEMO("users.json"), { with: { type: "json" } });
const demoEditors = await import(DEMO("editors.json"), { with: { type: "json" } });
const demoBrands = await import(DEMO("brands.json"), { with: { type: "json" } });
const demoCampaigns = await import(DEMO("campaigns.json"), { with: { type: "json" } });
const demoReviews = await import(DEMO("reviews.json"), { with: { type: "json" } });

const creatorsRaw = demoCreators.default;
const usersRaw = demoUsers.default;
const editorsRaw = demoEditors.default;
const brandsRaw = demoBrands.default;
const campaignsRaw = demoCampaigns.default;
const reviewsRaw = demoReviews.default;

const userById = new Map(usersRaw.map((u) => [u.id, u]));

// Indian names + cities used only where the original records are missing them.
const EDITOR_NAMES = [
  "Arjun Mehta",
  "Sneha Iyer",
  "Kabir Das",
  "Ananya Reddy",
  "Rohan Kapoor",
  "Ira Desai",
  "Veer Singh",
  "Zara Ali",
];
const EDITOR_CITIES = [
  "Mumbai",
  "Bengaluru",
  "Delhi",
  "Hyderabad",
  "Pune",
  "Ahmedabad",
  "Chandigarh",
  "Kolkata",
];
const EDITOR_SPECIALTIES = [
  "Reels & short-form",
  "Brand films & commercials",
  "Documentary & long-form",
  "Corporate & testimonial",
  "Wedding films",
  "Travel & food",
  "Music videos",
  "Fashion & lookbooks",
];

function requireMin(array, label, minimum) {
  if (!Array.isArray(array) || array.length < minimum) {
    throw new Error(
      `seed-home-data: ${label} has ${array ? array.length : 0} records, minimum ${minimum} required`,
    );
  }
}

function writeJson(name, value) {
  return writeFile(OUT(name), JSON.stringify(value, null, 2) + "\n", "utf8");
}

// ---------------------------------------------------------------------------
// Derived talent fields (kept deterministic so slug, photo, role and city stay
// consistent across builds).
// ---------------------------------------------------------------------------
const TALENT_ROLES = [
  "Content Creator",
  "Video Editor",
  "Graphic Designer",
  "UI/UX Designer",
  "Animator",
];

function deriveRole(c, index) {
  const text = ((c.niches || []).concat(c.skills || []).join(" ")).toLowerCase();
  if (/motion|animat/.test(text)) return "Animator";
  if (/video|reel|film|edit/.test(text)) return "Video Editor";
  if (/graphic|design|ui[\s-]?ux|identity|packaging/.test(text)) {
    return /graphic|identity|packaging|fashion|styling/.test(text)
      ? "Graphic Designer"
      : "UI/UX Designer";
  }
  return TALENT_ROLES[index % TALENT_ROLES.length];
}

// Languages by city (Hindi + English baseline, regional language where the city
// implies it). Mirrors the bilingual Hindi/English labels the UI already uses.
const CITY_LANGUAGES = {
  Mumbai: ["Hindi", "English", "Marathi"],
  Delhi: ["Hindi", "English"],
  Bengaluru: ["English", "Hindi", "Kannada"],
  Hyderabad: ["Hindi", "English", "Telugu"],
  Chennai: ["Tamil", "English", "Hindi"],
  Kolkata: ["Hindi", "English", "Bengali"],
  Pune: ["Hindi", "English", "Marathi"],
  Ahmedabad: ["Hindi", "English", "Gujarati"],
  Chandigarh: ["Punjabi", "Hindi", "English"],
  Kochi: ["Malayalam", "English", "Hindi"],
  "Thiruvananthapuram": ["Malayalam", "English", "Hindi"],
};
function languagesFor(city) {
  return CITY_LANGUAGES[city] || ["Hindi", "English"];
}

// ---------------------------------------------------------------------------
// creators.json — reuse all 24 existing creator records, joined with users.json
// ---------------------------------------------------------------------------
const creators = creatorsRaw.map((c, index) => {
  const user = userById.get(c.userId);
  const followers = c.platforms.reduce((sum, p) => sum + Number(p.followers || 0), 0);
  return {
    id: c.id,
    name: user && user.displayName ? user.displayName : c.handle,
    handle: c.handle,
    city: c.city,
    state: c.state,
    niche: c.niches,
    followers,
    ratingAvg: c.ratingAvg,
    priceBandInr: c.priceBandInr,
    availability: c.availability,
    verified: c.verified,
    bio: c.bio || null,
    role: deriveRole(c, index), // stable across rebuilds
    languages: c.languages ?? languagesFor(c.city),
    skills: c.skills ?? [],
    joinedAt: c.joinedAt,
    avatarUrl: null,
  };
});
requireMin(creators, "creators", 12);

// ---------------------------------------------------------------------------
// editors.json — reuse the 8 existing editor records, Indian names invented
// where the original records only carry generic placeholder names.
// ---------------------------------------------------------------------------
const editors = editorsRaw.map((e, i) => {
  const idx = i % EDITOR_NAMES.length;
  return {
    id: e.id,
    name: EDITOR_NAMES[idx],
    city: EDITOR_CITIES[idx],
    specialty: EDITOR_SPECIALTIES[idx],
    tools: e.software,
    turnaroundHours: e.turnaroundHours,
    ratingAvg: e.rating,
    verified: true,
    role: "Video Editor",
    languages: languagesFor(EDITOR_CITIES[idx]),
    skills: e.software,
    bio: `${EDITOR_NAMES[idx]} | ${EDITOR_CITIES[idx]} editor | vetted on Influzworld`,
  };
});
requireMin(editors, "editors", 8);

// ---------------------------------------------------------------------------
// brands.json — reuse all existing brand records.
// ---------------------------------------------------------------------------
const brands = brandsRaw.map((b) => ({
  id: b.id,
  userId: b.userId,
  companyName: b.companyName,
  industry: b.industry,
  city: b.city,
  companySize: b.companySize,
  monthlyBudgetBandInr: b.monthlyBudgetBandInr,
  website: b.website || null,
  verified: b.verified,
  description: b.description || null,
}));
requireMin(brands, "brands", 10);

// ---------------------------------------------------------------------------
// campaigns.json — reuse all existing campaign records.
// ---------------------------------------------------------------------------
const campaigns = campaignsRaw.map((c) => ({
  id: c.id,
  brandId: c.brandId,
  title: c.title,
  niche: c.niche,
  platforms: c.platforms,
  objective: c.objective,
  deliverables: c.deliverables,
  budgetInr: c.budgetInr,
  deadline: c.deadline,
  status: c.status,
  brief: c.brief || null,
  followerRange: c.followerRange || null,
  applicantsCount: c.applicantsCount ?? 0,
  createdAt: c.createdAt,
}));
requireMin(campaigns, "campaigns", 8);

// ---------------------------------------------------------------------------
// journal.json — 3 notes carried from homeContent.js + 3 invented notes.
// ---------------------------------------------------------------------------
const journal = [
  {
    id: "jrn_001",
    date: "12 Nov 2026",
    title: "On restraint in creator work",
    excerpt: "Quiet rooms beat loud marketplaces. Why restraint wins.",
    image: "/home/journal-1.webp",
    to: "#journal",
  },
  {
    id: "jrn_002",
    date: "05 Nov 2026",
    title: "Why briefs need a voice",
    excerpt: "Hindi–English project names travel further than you think.",
    image: "/home/journal-2.webp",
    to: "#journal",
  },
  {
    id: "jrn_003",
    date: "29 Oct 2026",
    title: "The case for 48-hour edits",
    excerpt: "Timestamps, notes and frame-accurate review.",
    image: "/home/journal-3.webp",
    to: "#journal",
  },
  {
    id: "jrn_004",
    date: "18 Oct 2026",
    title: "Escrow, invoicing and GST/TDS",
    excerpt: "Why compliant payouts matter for creator brands and editors alike.",
    image: "/home/editor-timeline.webp",
    to: "#journal",
  },
  {
    id: "jrn_005",
    date: "09 Oct 2026",
    title: "Micro-creators, real reach",
    excerpt: "The 10K to 100K follower band that brands actually book.",
    image: "/home/creator-set.webp",
    to: "#journal",
  },
  {
    id: "jrn_006",
    date: "01 Oct 2026",
    title: "Building a vetted editor bench",
    excerpt: "48-hour managed edits start with editors who show up.",
    image: "/home/film-crew.webp",
    to: "#journal",
  },
];
requireMin(journal, "journal", 6);

// ---------------------------------------------------------------------------
// reviews.json — reuse the 11 existing reviews with Indian-sounding authors.
// ---------------------------------------------------------------------------
const REVIEW_ROLES = ["Brand", "Creator", "Editor"];
const BRAND_AUTHORS = [
  "NeemTree Personal Care",
  "Darjeeling Dreams",
  "Monsoon Threads",
  "Saffron Skincare",
  "Chai Tapri Co.",
];
const PERSON_AUTHORS = [
  "Aarav Patel",
  "Zoya Khan",
  "Sneha Iyer",
  "Arjun Mehta",
  "Kabir Das",
  "Ira Desai",
  "Veer Singh",
  "Ananya Reddy",
];

// Distribute review timestamps across a 30-second video so each item has a
// distinct video timestamp (e.g. 00:12, 01:05) rather than a calendar date.
const VIDEO_DURATION_SECONDS = 30;
const reviews = reviewsRaw.map((r, i) => {
  const role = REVIEW_ROLES[i % REVIEW_ROLES.length];
  const pool = role === "Brand" ? BRAND_AUTHORS : PERSON_AUTHORS;
  const timestampSeconds = Math.floor((i / Math.max(reviewsRaw.length - 1, 1)) * VIDEO_DURATION_SECONDS);
  return {
    id: r.id,
    author: pool[i % pool.length],
    role,
    comment: r.comment,
    rating: r.rating,
    timestamp: r.timestamp,
    timestampSeconds,
  };
});
requireMin(reviews, "reviews", 6);

// ---------------------------------------------------------------------------
// home.json — front page copy. Facts: 48-hour managed edit, escrow-backed
// payouts, GST/TDS-compliant invoicing, vetted editors, micro-creators
// with 10K to 100K followers.
// ---------------------------------------------------------------------------
const openCampaigns = campaigns.filter((c) => c.status === "open");
const home = {
  hero: {
    eyebrow: "WHERE CREATORS MEET CRAFT",
    headlineLine1: "MEET",
    accentPhrases: ["Speed", "Craft", "Clarity", "Trust"],
    subtext:
      "India's marketplace connecting creators, vetted editors and brands — 48-hour managed edits, escrow-backed payouts and GST/TDS-compliant invoicing at every step.",
    cta: { label: "Discover briefs", to: "/campaigns" },
    poster: "/home/hero-poster.webp",
  },
  nav: [
    { label: "Creators", to: "/creators" },
    { label: "Editors", to: "#editors" },
    { label: "Brands", to: "#brands" },
    { label: "How it works", to: "#how-it-works" },
    { label: "About", to: "#about" },
  ],
  menu: [
    { label: "Creators", to: "/creators" },
    { label: "Editors", to: "#editors" },
    { label: "Brands", to: "#brands" },
    { label: "How it works", to: "#how-it-works" },
    { label: "About", to: "#about" },
  ],
  valueProps: [
    {
      title: "48-hour managed edit",
      description:
        "Raw footage to final cut in 48 hours, with timestamped review loops and vetted editors.",
    },
    {
      title: "Escrow-backed payouts",
      description:
        "Brand funds are held in escrow and released only when the final cut is approved.",
    },
    {
      title: "GST/TDS-compliant invoicing",
      description:
        "Every payout comes with GST/TDS-compliant invoices for Indian brands and creators.",
    },
  ],
  howItWorks: {
    steps: [
      { num: "01", title: "Upload", text: "Raw footage and briefs land in your secure cloud vault." },
      {
        num: "02",
        title: "Edit",
        text: "Vetted editors cut within 48 hours with timestamped review loops.",
      },
      { num: "03", title: "Approve", text: "Frame-accurate notes, then final delivery." },
    ],
    trust: ["48-HOUR TURNAROUND", "VETTED EDITORS", "TIMESTAMPED REVIEWS", "SECURE VAULT"],
  },
  audiencePanels: [
    {
      title: "For creators",
      body:
        "Briefs that fit your voice, not an algorithm. Micro-creators with 10K to 100K followers are welcome here.",
      cta: { label: "Start creating", to: "/creators" },
    },
    {
      title: "For editors",
      body:
        "48-hour managed edit slots, escrow-backed payouts and GST/TDS-compliant invoicing.",
      cta: { label: "Join the bench", to: "#editors" },
    },
    {
      title: "For brands",
      body:
        "Campaigns with vetted editors, timestamped review loops and \u20B9-transparent budgets.",
      cta: { label: "Post a brief", to: "/campaigns" },
    },
    {
      title: "For agencies",
      body: "White-label production pipelines for multi-city creator campaigns.",
      cta: { label: "Talk to us", to: "#about" },
    },
  ],
  statsBand: [
    { label: "Creators", value: String(creators.length) },
    { label: "Editors", value: String(editors.length) },
    { label: "Brands", value: String(brands.length) },
    { label: "Open campaigns", value: String(openCampaigns.length) },
  ],
  closingCta: {
    title: "Begin your story.",
    accent: "— Join creators, editors and brands on Influzworld.",
    button: { label: "Join Influzworld", to: "/signup" },
    bg: "/home/design-workspace.webp",
  },
  newsletter: {
    headline: "New briefs every week.",
    body: "Subscribe for editorial notes, open commissions and platform updates.",
    button: { label: "Subscribe", to: "#newsletter" },
  },
  creators: {
    title: "Creators & editors",
    subline: "Micro-creators with 10K to 100K followers and vetted editors across Indian cities.",
    tabs: [
      { label: "Creators", value: "creators" },
      { label: "Editors", value: "editors" },
    ],
  },
  footer: {
    tagline: "New briefs every week. Subscribe for editorial notes.",
    copyright: "© 2026 Influzworld. All rights reserved.",
    columns: [
      {
        heading: "Platform",
        links: [
          { label: "Browse", to: "/" },
          { label: "Create", to: "/signup" },
          { label: "Briefs", to: "/campaigns" },
          { label: "Talents", to: "/campaigns" },
        ],
      },
      {
        heading: "Company",
        links: [
          { label: "About", to: "/" },
          { label: "Journal", to: "#journal" },
          { label: "Careers", to: "/" },
          { label: "Press", to: "/" },
        ],
      },
      {
        heading: "Support",
        links: [
          { label: "Help center", to: "/" },
          { label: "Contact us", to: "/" },
          { label: "Terms of service", to: "/" },
          { label: "Privacy policy", to: "/" },
        ],
      },
      {
        heading: "Legal",
        links: [
          { label: "Copyright", to: "/" },
          { label: "Licensing", to: "/" },
          { label: "Community guidelines", to: "/" },
          { label: "Status", to: "/" },
        ],
      },
    ],
  },
};

await mkdir(ROOT, { recursive: true });
await writeJson("home.json", home);
await writeJson("creators.json", creators);
await writeJson("editors.json", editors);
await writeJson("brands.json", brands);
await writeJson("campaigns.json", campaigns);
await writeJson("journal.json", journal);
await writeJson("reviews.json", reviews);

console.log("seed-home-data: wrote derived files into src/data/");
console.log("  home.json          (copy object)");
console.log(`  creators.json      ${creators.length} records`);
console.log(`  editors.json       ${editors.length} records`);
console.log(`  brands.json        ${brands.length} records`);
console.log(`  campaigns.json     ${campaigns.length} records (${openCampaigns.length} open)`);
console.log(`  journal.json       ${journal.length} records`);
console.log(`  reviews.json       ${reviews.length} records`);
console.log("seed-home-data: done (idempotent)");

