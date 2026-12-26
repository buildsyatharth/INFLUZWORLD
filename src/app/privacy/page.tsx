import LegalPageShell from "@/components/legal/LegalPageShell";

const SECTIONS = [
  {
    heading: "1. Information We Collect",
    body: "We collect account details such as name, email address, selected role, display name, and workspace preferences required to operate your InfluZWorld account.",
  },
  {
    heading: "2. How We Use Information",
    body: "Your data powers authentication, role-based dashboard routing, brief collaboration, milestone escrow status updates, and GST/TDS-compliant invoice preparation.",
  },
  {
    heading: "3. Data Sharing & Security",
    body: "We never sell personal data. Information is shared only with project collaborators inside active briefs and essential infrastructure providers supporting the platform.",
  },
  {
    heading: "4. Contact & Data Requests",
    body: "To request data export, correction, or account deletion, contact support@influzworld.com from your registered email address.",
  },
] as const;

export default function PrivacyPage() {
  return (
    <LegalPageShell
      badge="Privacy"
      title="Privacy"
      accent="Policy."
      updated="December 2026"
      intro="This placeholder policy summarizes how InfluZWorld handles user information across the marketplace. Full DPDP-aligned legal documentation will be published prior to public launch."
      sections={SECTIONS}
    />
  );
}
