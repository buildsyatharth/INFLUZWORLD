// src/services/campaignService.ts  -- one file per entity, typed in and out
import { api } from "./apiClient";
import type { Campaign, CampaignCreateInput } from "@/lib/schemas";

const qs = (o: Record<string, unknown>) =>
  new URLSearchParams(Object.entries(o).filter(([, v]) => v != null) as [string, string][]).toString();

export const campaignService = {
  list: (q: { status?: string; niche?: string; page?: number } = {}) =>
    api<Campaign[]>(`/campaigns?${qs(q)}`),
  create: (input: CampaignCreateInput) =>
    api<Campaign>("/campaigns", { method: "POST", body: JSON.stringify(input) }),
};