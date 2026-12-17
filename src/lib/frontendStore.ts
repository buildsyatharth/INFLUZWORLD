export type UserRole = "BRAND" | "CREATOR" | "FREELANCER";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  city: string;
  language: string;
  handle?: string;
  company_name?: string;
  niche?: string;
  discipline?: string;
  portfolio_url?: string;
  gst_number?: string;
  rate_inr?: number;
}

export interface CampaignAssignment {
  id: string;
  title: string;
  brand_name: string;
  creator_name: string;
  freelancer_name: string;
  discipline: string;
  niche: string;
  language: string;
  budget_inr: number;
  brief: string;
  status: "BRIEF_LOCKED" | "RAW_UPLOADED" | "IN_REVIEW" | "APPROVED";
  due_at: string;
  raw_footage_url?: string;
  deliverable_url?: string;
}

export interface ReviewNote {
  id: string;
  assignment_id: string;
  timecode: string;
  note: string;
  author_role: string;
}

interface InfluzFrontendState {
  users: UserProfile[];
  assignments: CampaignAssignment[];
  reviews: ReviewNote[];
}

const STORAGE_KEY = "influzworld_frontend_state_v1";
const SESSION_KEY = "influzworld_active_user_v1";

function getSeedState(): InfluzFrontendState {
  const now = Date.now();
  return {
    users: [
      {
        id: "u-brand-1",
        name: "Rohan Mehta",
        email: "brand@influzworld.in",
        role: "BRAND",
        city: "Mumbai",
        language: "Hinglish",
        company_name: "boAt Audio Labs",
        niche: "Tech & Gadgets",
        gst_number: "27AABCI8921K1Z5",
      },
      {
        id: "u-creator-1",
        name: "Ananya Verma",
        email: "creator@influzworld.in",
        role: "CREATOR",
        city: "Bengaluru",
        language: "Hinglish",
        handle: "@ananyatech",
        niche: "Tech & Gadgets",
        rate_inr: 9000,
      },
      {
        id: "u-creator-2",
        name: "Kabir Deshmukh",
        email: "kabir@influzworld.in",
        role: "CREATOR",
        city: "Pune",
        language: "Marathi",
        handle: "@kabirfinance",
        niche: "Personal Finance",
        rate_inr: 12000,
      },
      {
        id: "u-free-1",
        name: "Siddharth Nair",
        email: "editor@influzworld.in",
        role: "FREELANCER",
        city: "Kochi",
        language: "Hinglish",
        discipline: "Video Editing",
        portfolio_url: "https://drive.google.com/showreel-siddharth",
        rate_inr: 3000,
      },
      {
        id: "u-free-2",
        name: "Meera Kulkarni",
        email: "design@influzworld.in",
        role: "FREELANCER",
        city: "Indore",
        language: "Hindi",
        discipline: "Thumbnail & Graphic Design",
        portfolio_url: "https://behance.net/meerak",
        rate_inr: 1500,
      },
      {
        id: "u-free-3",
        name: "Aryan Tiwari",
        email: "script@influzworld.in",
        role: "FREELANCER",
        city: "Bhopal",
        language: "Hinglish",
        discipline: "Scriptwriting & Hooks",
        portfolio_url: "https://notion.so/aryanscripts",
        rate_inr: 2000,
      },
    ],
    assignments: [
      {
        id: "asg-101",
        title: "boAt Nirvana ANC 60s Launch Reel",
        brand_name: "boAt Audio Labs",
        creator_name: "Ananya Verma (@ananyatech)",
        freelancer_name: "Siddharth Nair",
        discipline: "Video Editing",
        niche: "Tech & Gadgets",
        language: "Hinglish",
        budget_inr: 15000,
        brief:
          "3-second ANC sound-isolation hook, close-up b-roll of matte case, clear CTA link in bio.",
        status: "RAW_UPLOADED",
        due_at: new Date(now + 41 * 3600 * 1000).toISOString(),
        raw_footage_url: "https://vault.influzworld.in/raw/boat-anc-takes.mp4",
      },
      {
        id: "asg-102",
        title: "Zero-Fee SIP Explainer Carousel & Thumbnail Pack",
        brand_name: "Groww Wealth",
        creator_name: "Kabir Deshmukh (@kabirfinance)",
        freelancer_name: "Meera Kulkarni",
        discipline: "Thumbnail & Graphic Design",
        niche: "Personal Finance",
        language: "Hindi",
        budget_inr: 10000,
        brief:
          "High-contrast 7-slide Instagram carousel + YouTube thumbnail explaining index compounding.",
        status: "IN_REVIEW",
        due_at: new Date(now + 72 * 3600 * 1000).toISOString(),
        deliverable_url: "https://vault.influzworld.in/final/sip-pack-v1.zip",
      },
    ],
    reviews: [
      {
        id: "rev-1",
        assignment_id: "asg-101",
        timecode: "00:08",
        note: "Add crisp bass-drop sound effect when ANC toggles on.",
        author_role: "CREATOR",
      },
    ],
  };
}

export function loadStore(): InfluzFrontendState {
  if (typeof window === "undefined") return getSeedState();
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seed = getSeedState();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
  try {
    return JSON.parse(raw) as InfluzFrontendState;
  } catch {
    return getSeedState();
  }
}

export function saveStore(next: InfluzFrontendState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

export function getActiveUser(): UserProfile | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export function setActiveUser(user: UserProfile | null) {
  if (typeof window === "undefined") return;
  if (!user) {
    window.localStorage.removeItem(SESSION_KEY);
  } else {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  }
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);
}