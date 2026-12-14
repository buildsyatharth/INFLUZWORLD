export type UserRole = "BRAND" | "CREATOR" | "FREELANCER";

export type AssignmentStatus =
  | "BRIEF_LOCKED"
  | "RAW_UPLOADED"
  | "IN_REVIEW"
  | "APPROVED";

export interface UserEntity {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  city: string;
  language: string;
  company_name?: string;
  gst_number?: string;
  handle?: string;
  niche?: string;
  discipline?: string;
  portfolio_url?: string;
  rate_inr?: number;
  created_at: string;
}

export interface EscrowBreakdown {
  gross_inr: number;
  creator_share_inr: number; // 60%
  freelancer_share_inr: number; // 20%
  platform_fee_inr: number; // 20%
  settled: boolean;
  settled_at?: string;
}

export interface AssignmentEntity {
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
  status: AssignmentStatus;
  sla_hours: number; // 48 strictly for Video Editing; 72 default for other disciplines
  due_at: string;
  raw_footage_url?: string;
  deliverable_url?: string;
  escrow: EscrowBreakdown;
  created_at: string;
}

export interface ReviewNoteEntity {
  id: string;
  assignment_id: string;
  timecode: string;
  note: string;
  author_role: string;
  created_at: string;
}