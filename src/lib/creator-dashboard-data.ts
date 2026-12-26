export type AssignmentStage =
  | "Script Approved"
  | "Editing"
  | "Review"
  | "Delivered";

export const ASSIGNMENT_STAGES: readonly AssignmentStage[] = [
  "Script Approved",
  "Editing",
  "Review",
  "Delivered",
] as const;

export type LiveAssignment = {
  id: string;
  title: string;
  brand: string;
  deliverableType: string;
  specialistName: string;
  specialistRole: string;
  specialistInitials: string;
  progressPct: number;
  stageIndex: 0 | 1 | 2 | 3;
  completedSteps: readonly string[];
  nextStep: string;
  dueLabel: string;
  isVideoEdit: boolean;
  isDemo: true;
};

export type ReviewChecklistItem = {
  id: string;
  label: string;
  checked: boolean;
};

export type StructuredReview = {
  id: string;
  assignmentTitle: string;
  brand: string;
  version: string;
  submittedAt: string;
  reviewerName: string;
  format: string;
  durationAspect: string;
  captionStatus: string;
  checklist: readonly ReviewChecklistItem[];
  timestampedNotes: readonly { id: string; time: string; text: string }[];
  strengths: readonly string[];
  requiredRevisions: readonly string[];
  isDemo: true;
};

export type BrandOfferDetail = {
  id: string;
  brand: string;
  campaignTitle: string;
  payoutInr: number;
  goal: string;
  deliverables: readonly string[];
  draftDue: string;
  reviewWindow: string;
  publishDate: string;
  hashtags: readonly string[];
  tags: string;
  exclusivity: string;
  dos: readonly string[];
  donts: readonly string[];
  status: "pending" | "accepted" | "declined";
  isDemo: true;
};

export const CREATOR_LIVE_ASSIGNMENTS: readonly LiveAssignment[] = [
  {
    id: "la-diwali-noise",
    title: "Diwali Reel Campaign",
    brand: "Noise Audio",
    deliverableType: "9:16 Reel Cut (45–60s)",
    specialistName: "Siddharth Nair",
    specialistRole: "Lead Video Editor",
    specialistInitials: "SN",
    progressPct: 72,
    stageIndex: 2,
    completedSteps: [
      "Script approved by Noise Audio",
      "A-roll & B-roll synced with beat cues",
      "Draft v2 uploaded with subtitles",
    ],
    nextStep: "Approve v2 cut after tightening 0:08 intro & logo sting",
    dueLabel: "19h left on 48h SLA",
    isVideoEdit: true,
    isDemo: true,
  },
  {
    id: "la-kora-desk",
    title: "Minimalist Studio Tour",
    brand: "Kora Desk Setup",
    deliverableType: "YouTube Integration + 2x Stories",
    specialistName: "Priya Deshmukh",
    specialistRole: "Visual & Thumbnail Designer",
    specialistInitials: "PD",
    progressPct: 48,
    stageIndex: 1,
    completedSteps: [
      "Brand brief & product shots confirmed",
      "Storyboard framing signed off",
    ],
    nextStep: "Finish thumbnail A/B concepts & story sticker layout",
    dueLabel: "Due in 2 days",
    isVideoEdit: false,
    isDemo: true,
  },
  {
    id: "la-voltedge-launch",
    title: "Earbuds Launch Hook Pack",
    brand: "VoltEdge Audio",
    deliverableType: "3x Short-Form Scripts & Hooks",
    specialistName: "Arjun Kulkarni",
    specialistRole: "Scriptwriter & UGC Strategist",
    specialistInitials: "AK",
    progressPct: 90,
    stageIndex: 3,
    completedSteps: [
      "Hook angles approved",
      "Final CTA copy locked",
      "Shot-list handed over to creator",
    ],
    nextStep: "Record voiceover & attach final link sticker",
    dueLabel: "Ready to deliver",
    isVideoEdit: false,
    isDemo: true,
  },
] as const;

export const CREATOR_REVIEWS: readonly StructuredReview[] = [
  {
    id: "rev-noise-v2",
    assignmentTitle: "Diwali Reel Campaign",
    brand: "Noise Audio",
    version: "v2 Draft",
    submittedAt: "Submitted 2h ago · Dec 26",
    reviewerName: "Siddharth Nair",
    format: "MP4 · H.264 · 1080×1920",
    durationAspect: "52s · 9:16 Vertical",
    captionStatus: "Kinetic captions + safe zones applied",
    checklist: [
      { id: "chk-brand", label: "Brand Guidelines Checked", checked: true },
      { id: "chk-audio", label: "Audio Sync", checked: true },
      { id: "chk-color", label: "Color Grading", checked: true },
      { id: "chk-sub", label: "Subtitles & Safe Zones", checked: false },
    ],
    timestampedNotes: [
      { id: "tn-1", time: "0:08", text: "Tighten intro cut before the earbuds case reveal." },
      { id: "tn-2", time: "0:24", text: "Swap logo sting to the white monochrome variant." },
      { id: "tn-3", time: "0:41", text: "Lift end-card CTA text slightly above Reels UI bar." },
    ],
    strengths: [
      "Strong opening hook pacing with crisp product close-ups.",
      "Warm festive grading matches Noise Audio campaign deck.",
      "Clean music drop transitions at 0:16 and 0:34.",
    ],
    requiredRevisions: [
      "Adjust 0:41 subtitle placement inside Instagram safe zone.",
      "Swap 0:24 logo sting and re-export master at 20 Mbps.",
    ],
    isDemo: true,
  },
  {
    id: "rev-kora-v1",
    assignmentTitle: "Minimalist Studio Tour",
    brand: "Kora Desk Setup",
    version: "v1 Concept",
    submittedAt: "Submitted yesterday · Dec 25",
    reviewerName: "Priya Deshmukh",
    format: "Figma + Layered PSD + PNG",
    durationAspect: "1280×720 · 16:9 Thumbnail",
    captionStatus: "3 headline hook options drafted",
    checklist: [
      { id: "chk-kora-brand", label: "Brand Guidelines Checked", checked: true },
      { id: "chk-kora-contrast", label: "Mobile Readability Check", checked: true },
      { id: "chk-kora-product", label: "Product Focal Clarity", checked: true },
      { id: "chk-kora-export", label: "Final Layered Exports", checked: false },
    ],
    timestampedNotes: [
      { id: "tn-k1", time: "Var A", text: "Increase desk lamp contrast behind monitor edge." },
      { id: "tn-k2", time: "Var B", text: "Test shorter 3-word badge copy for mobile feed." },
    ],
    strengths: [
      "Clean uncluttered layout keeps the desk mat hero visible.",
      "Readable bold sans type even at thumbnail feed scale.",
    ],
    requiredRevisions: [
      "Deliver final compressed PNG (<2 MB) + editable PSD link.",
    ],
    isDemo: true,
  },
] as const;

export const CREATOR_BRAND_OFFERS: readonly BrandOfferDetail[] = [
  {
    id: "offer-voltedge",
    brand: "VoltEdge Audio",
    campaignTitle: "Wireless Earbuds Launch Reel + Mention",
    payoutInr: 28000,
    goal: "Drive launch-week awareness and link clicks for the AirPulse Pro earbuds with an authentic desk-to-commute sound test.",
    deliverables: [
      "1x Instagram Reel (45–60s vertical, 1080×1920)",
      "2x Instagram Stories with official product link sticker",
      "Clean raw clip handover (no music overlay)",
    ],
    draftDue: "Dec 29, 2026",
    reviewWindow: "48 hours",
    publishDate: "Jan 2, 2027",
    hashtags: ["#VoltEdgeAudio", "#AirPulsePro", "#SoundUnplugged"],
    tags: "@voltedgeaudio",
    exclusivity: "30-day category exclusivity (wireless earbuds)",
    dos: [
      "Show case opening and ANC toggle in natural lighting.",
      "Pin official discount code comment for first 72 hours.",
    ],
    donts: [
      "Do not feature competing audio brand logos in frame.",
      "Avoid unverified battery-hour claims outside the brief.",
    ],
    status: "pending",
    isDemo: true,
  },
  {
    id: "offer-kora",
    brand: "Kora Desk Setup",
    campaignTitle: "Minimalist Studio Tour Integration",
    payoutInr: 21000,
    goal: "Highlight ergonomic cable management and walnut desk shelf organization in a natural creator workflow video.",
    deliverables: [
      "1x YouTube mid-roll integration (60–75s)",
      "2x Instagram Stories with tracked link sticker",
      "3x high-res still photos for brand socials",
    ],
    draftDue: "Jan 3, 2027",
    reviewWindow: "72 hours",
    publishDate: "Jan 7, 2027",
    hashtags: ["#KoraDesk", "#CleanSetup", "#CreatorStudio"],
    tags: "@koradesksetup",
    exclusivity: "No exclusivity required",
    dos: [
      "Include clean overhead B-roll of the desk shelf setup.",
      "Add pinned link in YouTube description top 3 lines.",
    ],
    donts: [
      "Avoid dark backlit shots hiding wood grain finish.",
    ],
    status: "pending",
    isDemo: true,
  },
] as const;
