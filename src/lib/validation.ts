import { UserRole } from "./types";

export function validateCreateUser(body: Record<string, unknown>) {
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const role = String(body.role || "").toUpperCase() as UserRole;
  const city = String(body.city || "").trim();
  const language = String(body.language || "Hinglish").trim();

  if (!name || !email || !city || !["BRAND", "CREATOR", "FREELANCER"].includes(role)) {
    return { error: "Missing or invalid required fields: name, email, role, city." };
  }

  return {
    data: {
      name,
      email,
      role,
      city,
      language,
      company_name: body.company_name ? String(body.company_name).trim() : undefined,
      gst_number: body.gst_number ? String(body.gst_number).trim() : undefined,
      handle: body.handle ? String(body.handle).trim() : undefined,
      niche: body.niche ? String(body.niche).trim() : undefined,
      discipline: body.discipline ? String(body.discipline).trim() : undefined,
      portfolio_url: body.portfolio_url ? String(body.portfolio_url).trim() : undefined,
      rate_inr: body.rate_inr ? Number(body.rate_inr) : undefined,
    },
  };
}

export function validateCreateAssignment(body: Record<string, unknown>) {
  const title = String(body.title || "").trim();
  const brand_name = String(body.brand_name || "Partner Brand").trim();
  const creator_name = String(body.creator_name || "").trim();
  const freelancer_name = String(body.freelancer_name || "").trim();
  const discipline = String(body.discipline || "Video Editing").trim();
  const niche = String(body.niche || "General").trim();
  const language = String(body.language || "Hinglish").trim();
  const budget_inr = Number(body.budget_inr || 0);
  const brief = String(body.brief || "").trim();

  if (!title || !creator_name || !freelancer_name || budget_inr < 500) {
    return {
      error:
        "Invalid assignment payload: title, creator_name, freelancer_name, and budget_inr (>= 500) are required.",
    };
  }

  return {
    data: {
      title,
      brand_name,
      creator_name,
      freelancer_name,
      discipline,
      niche,
      language,
      budget_inr,
      brief: brief || "Deliver high-retention campaign asset per locked brief.",
    },
  };
}