import LegalPageShell from "@/components/legal/LegalPageShell";

const SECTIONS = [
  {
    heading: "1. Milestone Protection",
    body: "Campaign and brief funds lock securely in escrow before work starts and release across agreed draft, revision, and final sign-off stages.",
  },
  {
    heading: "2. Upfront Project Pricing",
    body: "Every campaign and brief displays clear upfront pricing inside your workspace with no hidden agency retainers or account-manager markups.",
  },
  {
    heading: "3. 48-Hour Video-Editor SLA",
    body: "Our 48-hour delivery guarantee applies strictly to managed video editing assignments. Non-video freelance categories follow the custom delivery windows confirmed in each brief.",
  },
  {
    heading: "4. Disputes & Refunds",
    body: "If a deliverable materially deviates from the agreed brief, either party may open a review prior to milestone release. Unreleased escrow funds remain paused while our operations team verifies brief compliance.",
  },
  {
    heading: "5. Support",
    body: "For escrow inquiries or invoice questions, reach out to support@influzworld.com with your assignment ID.",
  },
] as const;

export default function EscrowPolicyPage() {
  return (
    <LegalPageShell
      badge="Escrow"
      title="Escrow & Refund"
      accent="Policy."
      updated="December 2026"
      intro="This placeholder overview explains how InfluZWorld protects campaign and project payments with milestone escrow."
      sections={SECTIONS}
    />
  );
}
