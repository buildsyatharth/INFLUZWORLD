// src/types/dashboard.ts -- payload shapes returned by GET /api/dashboard
import type { Job } from "./jobs";
import type { Campaign } from "@/lib/schemas";

export type DashboardStats = {
  availableCampaigns: number;
  openJobs: number;
  activeAssignments: number;
  totalEarnedInr: number;
  rating: number;
};

export type CampaignSummary = {
  id: string;
  title: string;
  status: string;
  objective: string;
};

export type AssignmentSummary = {
  id: string;
  title: string;
  status: string;
  budgetInr: number;
  assignedAt: string;
};

export type DashboardData = {
  role: "creator" | "freelancer" | "brand" | "both";
  stats: DashboardStats;
  campaigns: Campaign[];
  jobs: Job[];
  assignments: AssignmentSummary[];
};
