import LegalPageShell from "@/components/legal/LegalPageShell";

const SECTIONS = [
  {
    heading: "1. Direct Marketplace Role",
    body: "InfluZWorld operates as a direct three-sided marketplace connecting Creators, Freelancers, and Brands. InfluZWorld is not a creative agency and does not represent parties as an agent or employer.",
  },
  {
    heading: "2. Account Responsibilities",
    body: "Members must provide accurate profile information, maintain account security, and use role-appropriate workspaces strictly for legitimate briefs, deliverables, and payments.",
  },
  {
    heading: "3. Delivery Timelines & 48-Hour SLA",
    body: "The 48-hour delivery SLA applies strictly to managed video editing assignments. Timelines for all other freelance categories—including design, writing, UGC, AI workflows, audio, motion, web development, and strategy—are agreed directly within each brief.",
  },
  {
    id: "guidelines",
    heading: "4. Creator & Freelancer Guidelines",
    body: "All collaborators agree to deliver original, rights-cleared work, provide clear revision feedback inside the project brief, communicate professionally, and respect agreed milestone schedules before requesting escrow release.",
  },
] as const;

export default function TermsPage() {
  return (
    <LegalPageShell
      badge="Legal"
      title="Terms of"
      accent="Service."
      updated="December 2026"
      intro="This placeholder summary outlines core marketplace rules governing Creators, Freelancers, and Brands on InfluZWorld. Final legal terms will be published prior to public launch."
      sections={SECTIONS}
    />
  );
}
