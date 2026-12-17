import { redirect } from "next/navigation";

export default function SignupPage({
  searchParams,
}: {
  searchParams: { role?: string };
}) {
  const role = searchParams.role ? `&role=${searchParams.role}` : "";
  redirect(`/auth?tab=signup${role}`);
}
