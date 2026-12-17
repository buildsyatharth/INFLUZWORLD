import Link from "next/link";

export default function CampaignsPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0b0b0b] p-6 text-[#f7f3ec]">
      <div className="max-w-md w-full text-center space-y-6">
        <h1 className="text-4xl font-serif font-light italic tracking-wide">Campaigns</h1>
        <p className="text-[#f7f3ec]/70">
          Browse open briefs from Indian D2C brands and start collaborating.
        </p>
        <Link href="/" className="text-[#b08968] underline underline-offset-4 hover:text-[#a37653]">
          ← Back to home
        </Link>
      </div>
    </div>
  );
}
