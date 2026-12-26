export type DemoCreatorProfile = {
  id: string;
  name: string;
  handle: string;
  initials: string;
  niche: string;
  need: string;
  badge?: string;
  isDemo: true;
};

export type DemoFreelancerProfile = {
  id: string;
  name: string;
  initials: string;
  role: string;
  turnaround: string;
  tools: string;
  skills: readonly string[];
  startingRateInr: number;
  category: CreatorBriefCategory;
  isSla48h?: boolean;
  isDemo: true;
};

export type CreatorBriefCategory =
  | "Video Editing"
  | "Thumbnails"
  | "Design"
  | "Scriptwriting"
  | "UGC"
  | "Audio"
  | "AI Workflows"
  | "Web / Ops";

export const CREATOR_CATEGORIES: readonly CreatorBriefCategory[] = [
  "Video Editing",
  "Thumbnails",
  "Design",
  "Scriptwriting",
  "UGC",
  "Audio",
  "AI Workflows",
  "Web / Ops",
] as const;

export const CREATOR_FILTER_PILLS = [
  "All",
  "Video Editing (48h SLA)",
  "Thumbnails",
  "Scripts & UGC",
  "AI Workflows",
] as const;

export type CreatorFilterPill = (typeof CREATOR_FILTER_PILLS)[number];

/** Export kept empty for legacy unused components; splits remain internal/admin-only. */
export const DEMO_PLATFORM_FEE_RATE = 0;

export type DraftNote = {
  id: string;
  timestamp: string;
  note: string;
};

export type BriefTemplate = {
  id: string;
  label: string;
  title: string;
  category: CreatorBriefCategory;
  budgetInr: number;
  description: string;
  isSla48h?: boolean;
};

export const BRIEF_TEMPLATES: readonly BriefTemplate[] = [
  {
    id: "tpl-yt-edit",
    label: "YouTube Edit (48h SLA)",
    title: "YouTube Main Video Edit (10–12 min)",
    category: "Video Editing",
    budgetInr: 12000,
    description: "Story pacing, B-roll overlays, color balance, captions, and clean SFX delivered within 48 hours.",
    isSla48h: true,
  },
  {
    id: "tpl-reels-pack",
    label: "3x Reels Pack (48h SLA)",
    title: "3x Short-Form Reels Pack (Vertical)",
    category: "Video Editing",
    budgetInr: 9000,
    description: "Three crisp 30–45s vertical cuts with hook pacing, kinetic captions, and music sync within 48 hours.",
    isSla48h: true,
  },
  {
    id: "tpl-thumbnail",
    label: "Thumbnail Design",
    title: "High-CTR YouTube Thumbnail Set (3 Concepts)",
    category: "Thumbnails",
    budgetInr: 3500,
    description: "Three bold A/B thumbnail concepts in Figma + layered PSD export for launch day.",
  },
  {
    id: "tpl-ugc-script",
    label: "UGC Script",
    title: "UGC Ad Script & Hook Variations (3 Scripts)",
    category: "UGC",
    budgetInr: 5000,
    description: "Three conversion-first UGC scripts with opening hooks, visual cues, and crisp CTA endings.",
  },
] as const;

export type DemoCreatorBrief = {
  id: string;
  title: string;
  category: CreatorBriefCategory;
  freelancerName: string;
  freelancerInitials: string;
  budgetInr: number;
  /** Milestone progress stages completed: 0, 1, 2, or 3. */
  releasedMilestones: 0 | 1 | 2 | 3;
  /** Only populated for Video Editing tasks (strictly video-editor 48h SLA). */
  slaCountdown?: string;
  timelineLabel: string;
  description: string;
  referenceUrl?: string;
  draftNotes?: readonly DraftNote[];
  isDemo: true;
};

export type DemoBrandInquiry = {
  id: string;
  brand: string;
  campaign: string;
  budgetRange: string;
  note: string;
  isDemo: true;
};

export type DemoFreelancerGig = {
  id: string;
  title: string;
  clientName: string;
  clientInitials: string;
  category: CreatorBriefCategory;
  budgetInr: number;
  releasedMilestones: 0 | 1 | 2 | 3;
  /** Strictly for Video Editing gigs (48h video-editor SLA). */
  slaCountdown?: string;
  timelineLabel: string;
  deliverableNote: string;
  isDemo: true;
};

export type DemoOpenBrief = {
  id: string;
  title: string;
  clientName: string;
  clientInitials: string;
  category: CreatorBriefCategory;
  budgetInr: number;
  turnaround: string;
  isSla48h?: boolean;
  summary: string;
  isDemo: true;
};

export const DEMO_CREATORS: readonly DemoCreatorProfile[] = [
  {
    id: "demo-creator-rohan",
    name: "Rohan Verma",
    handle: "@rohancreates",
    initials: "RV",
    niche: "Tech & Gadget Reviewer",
    need: "Needs weekly YouTube & Reel edits (48h SLA)",
    badge: "48h Video SLA",
    isDemo: true,
  },
  {
    id: "demo-creator-ananya",
    name: "Ananya Sharma",
    handle: "@ananyastyles",
    initials: "AS",
    niche: "Fashion & Lifestyle",
    need: "Needs Reels, carousels & brand-deal scripts",
    isDemo: true,
  },
  {
    id: "demo-creator-kabir",
    name: "Kabir Mehta",
    handle: "@kabirplays",
    initials: "KM",
    niche: "Gaming & Streams",
    need: "Needs high-CTR thumbnails & Shorts repurposing",
    isDemo: true,
  },
] as const;

export const DEMO_FREELANCERS: readonly DemoFreelancerProfile[] = [
  {
    id: "demo-freelancer-siddharth",
    name: "Siddharth Nair",
    initials: "SN",
    role: "Short-Form Video Editor",
    turnaround: "48h SLA",
    tools: "Premiere Pro / After Effects",
    skills: ["Reels", "Pacing", "Captions"],
    startingRateInr: 4500,
    category: "Video Editing",
    isSla48h: true,
    isDemo: true,
  },
  {
    id: "demo-freelancer-priya",
    name: "Priya Deshmukh",
    initials: "PD",
    role: "Thumbnail & Brand Designer",
    turnaround: "2–3 days",
    tools: "Photoshop / Figma",
    skills: ["Thumbnails", "Brand Kits", "Carousels"],
    startingRateInr: 2800,
    category: "Thumbnails",
    isDemo: true,
  },
  {
    id: "demo-freelancer-arjun",
    name: "Arjun Kulkarni",
    initials: "AK",
    role: "Scriptwriter & UGC Strategist",
    turnaround: "1–2 days",
    tools: "Hooks & Ad Copy",
    skills: ["Hooks", "UGC Scripts", "Retention"],
    startingRateInr: 3200,
    category: "Scriptwriting",
    isDemo: true,
  },
  {
    id: "demo-freelancer-meera",
    name: "Meera Joshi",
    initials: "MJ",
    role: "AI Workflow & Automation Specialist",
    turnaround: "3–5 days",
    tools: "No-Code / Content Ops",
    skills: ["Automations", "Repurposing", "Ops"],
    startingRateInr: 6500,
    category: "AI Workflows",
    isDemo: true,
  },
] as const;

export const DEMO_CREATOR_BRIEFS: readonly DemoCreatorBrief[] = [
  {
    id: "brief-demo-1",
    title: "Weekly Smartphone Review — Reel Cutdown Pack (3x)",
    category: "Video Editing",
    freelancerName: "Siddharth Nair",
    freelancerInitials: "SN",
    budgetInr: 12000,
    releasedMilestones: 1,
    slaCountdown: "19h left on 48h SLA",
    timelineLabel: "48h managed edit SLA",
    description: "Three 45-second vertical cuts with kinetic captions, B-roll pacing, and clean SFX.",
    draftNotes: [
      { id: "dn-1", timestamp: "0:14", note: "Tighten intro cut before the phone reveal." },
    ],
    isDemo: true,
  },
  {
    id: "brief-demo-2",
    title: "Flagship Comparison YouTube Thumbnail Set (4 Concepts)",
    category: "Thumbnails",
    freelancerName: "Priya Deshmukh",
    freelancerInitials: "PD",
    budgetInr: 6000,
    releasedMilestones: 2,
    timelineLabel: "2–3 day custom turnaround",
    description: "High-CTR A/B thumbnail concepts in Figma + layered PSD export.",
    isDemo: true,
  },
  {
    id: "brief-demo-3",
    title: "Q1 Tech Launch Hooks & Sponsored Segment Script",
    category: "Scriptwriting",
    freelancerName: "Arjun Kulkarni",
    freelancerInitials: "AK",
    budgetInr: 8000,
    releasedMilestones: 0,
    timelineLabel: "1–2 day custom turnaround",
    description: "Retention-first opening hooks and 45s natural brand integration copy.",
    isDemo: true,
  },
] as const;

export const DEMO_BRAND_INQUIRIES: readonly DemoBrandInquiry[] = [
  {
    id: "inq-demo-1",
    brand: "VoltEdge Audio (Demo Brand)",
    campaign: "Wireless Earbuds Launch Reel + YouTube Mention",
    budgetRange: "₹25,000 – ₹35,000",
    note: "Direct brief—escrow protection ready upon scope confirmation.",
    isDemo: true,
  },
  {
    id: "inq-demo-2",
    brand: "Kora Desk Setup (Demo Brand)",
    campaign: "Minimalist Studio Tour Integration",
    budgetRange: "₹18,000 – ₹24,000",
    note: "Looking for direct creator collaboration with no agency middleman.",
    isDemo: true,
  },
] as const;

export const DEMO_FREELANCER_GIGS: readonly DemoFreelancerGig[] = [
  {
    id: "gig-demo-1",
    title: "Tech Launch Reel Pack (3x 45s Cuts)",
    clientName: "Rohan Verma",
    clientInitials: "RV",
    category: "Video Editing",
    budgetInr: 12000,
    releasedMilestones: 1,
    slaCountdown: "14h left on 48h SLA",
    timelineLabel: "48h managed edit SLA",
    deliverableNote: "Premiere Pro project + graded vertical exports with kinetic captions.",
    isDemo: true,
  },
  {
    id: "gig-demo-2",
    title: "Gaming Stream Highlights — Shorts Repurpose",
    clientName: "Kabir Mehta",
    clientInitials: "KM",
    category: "Video Editing",
    budgetInr: 7500,
    releasedMilestones: 2,
    slaCountdown: "31h left on 48h SLA",
    timelineLabel: "48h managed edit SLA",
    deliverableNote: "Fast-paced cuts, meme callouts, and audio leveling ready for Shorts.",
    isDemo: true,
  },
  {
    id: "gig-demo-3",
    title: "Lookbook Carousel & Reel Hook Pack",
    clientName: "Ananya Sharma",
    clientInitials: "AS",
    category: "Scriptwriting",
    budgetInr: 5500,
    releasedMilestones: 0,
    timelineLabel: "2-day custom turnaround",
    deliverableNote: "Five scroll-stopping Reel hooks and brand-safe caption copy.",
    isDemo: true,
  },
] as const;

export const DEMO_OPEN_BRIEFS: readonly DemoOpenBrief[] = [
  {
    id: "open-demo-1",
    title: "YouTube Documentary Cut (12 min + Teaser)",
    clientName: "Rohan Verma",
    clientInitials: "RV",
    category: "Video Editing",
    budgetInr: 15000,
    turnaround: "48h SLA",
    isSla48h: true,
    summary: "Story-driven cut, motion callouts, and sound design from raw 4K footage.",
    isDemo: true,
  },
  {
    id: "open-demo-2",
    title: "High-CTR Thumbnail Batch (6 Variations)",
    clientName: "Kabir Mehta",
    clientInitials: "KM",
    category: "Thumbnails",
    budgetInr: 4500,
    turnaround: "2–3 days",
    summary: "Bold gaming compositions with layered PSD files for A/B testing.",
    isDemo: true,
  },
  {
    id: "open-demo-3",
    title: "D2C Fashion UGC Script & Shot List",
    clientName: "Ananya Sharma",
    clientInitials: "AS",
    category: "UGC",
    budgetInr: 6000,
    turnaround: "1–2 days",
    summary: "Three conversion-focused ad scripts with hook variations and B-roll cues.",
    isDemo: true,
  },
  {
    id: "open-demo-4",
    title: "Automated Clip-to-Notion Content Pipeline",
    clientName: "Rohan Verma",
    clientInitials: "RV",
    category: "AI Workflows",
    budgetInr: 9500,
    turnaround: "3–5 days",
    summary: "No-code workflow syncing raw uploads, transcripts, and draft checklists.",
    isDemo: true,
  },
] as const;
