// src/lib/schemas.ts -- the ONE source of truth for every data shape
import { z } from "zod";

export const Role = z.enum(["freelancer", "creator", "brand", "editor", "admin"]);
export type Role = z.infer<typeof Role>;

export const UserSchema = z.object({
  id: z.string().regex(/^usr_/),
  email: z.string().email(),
  name: z.string().min(2).optional(),
  displayName: z.string().min(1).optional(),
  avatarUrl: z.string().url().optional().nullable(),
  lastLoginAt: z.string().datetime().optional().nullable(),
  role: Role,
  passwordHash: z.string(),
  createdAt: z.string().datetime(),
});
export type User = z.infer<typeof UserSchema>;

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
export type LoginInput = z.infer<typeof LoginSchema>;

export const RegisterSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: Role,
});
export type RegisterInput = z.infer<typeof RegisterSchema>;

export const PlatformSchema = z.enum(["instagram", "youtube", "shorts", "x"]);
export type Platform = z.infer<typeof PlatformSchema>;

export const CreatorPlatformSchema = z.object({
  platform: PlatformSchema,
  handle: z.string().min(1).max(64),
  followers: z.number().int().nonnegative(),
  avgViews: z.number().int().nonnegative(),
  engagementRate: z.number().min(0).max(1),
});
export type CreatorPlatform = z.infer<typeof CreatorPlatformSchema>;

export const CreatorPriceBandSchema = z
  .object({
    min: z.number().int().nonnegative(),
    max: z.number().int().nonnegative(),
  })
  .refine((data) => data.max >= data.min, {
    message: "priceBandInr.max must be >= priceBandInr.min",
    path: ["max"],
  });
export type CreatorPriceBand = z.infer<typeof CreatorPriceBandSchema>;

export const CreatorPortfolioItemSchema = z.object({
  title: z.string().min(1).max(120),
  thumbnailUrl: z.string().url(),
  link: z.string().url(),
});
export type CreatorPortfolioItem = z.infer<typeof CreatorPortfolioItemSchema>;

export const CreatorProfileSchema = z.object({
  id: z.string().regex(/^crt_/),
  userId: z.string().min(1),
  handle: z.string().min(2).max(32),
  niches: z.array(z.string().min(1)).min(1),
  skills: z.array(z.string().min(1)).min(1),
  city: z.string().min(1),
  state: z.string().min(1),
  languages: z.array(z.string().min(1)).min(1),
  platforms: z.array(CreatorPlatformSchema).min(1),
  priceBandInr: CreatorPriceBandSchema,
  ratingAvg: z.number().min(0).max(5).default(0),
  ratingCount: z.number().int().nonnegative().default(0),
  completedProjects: z.number().int().nonnegative().default(0),
  availability: z.enum(["available", "busy"]).default("available"),
  bio: z.string().max(500).optional().nullable(),
  portfolio: z.array(CreatorPortfolioItemSchema).default([]),
  verified: z.boolean().default(false),
  joinedAt: z.string().datetime(),
});
export type CreatorProfile = z.infer<typeof CreatorProfileSchema>;

export const CreatorProfileCreateSchema = z.object({
  userId: z.string().min(1),
  handle: z.string().min(2).max(32),
  niches: z.array(z.string().min(1)).min(1),
  skills: z.array(z.string().min(1)).min(1),
  city: z.string().min(1),
  state: z.string().min(1),
  languages: z.array(z.string().min(1)).min(1),
  platforms: z.array(CreatorPlatformSchema).min(1),
  priceBandInr: CreatorPriceBandSchema,
  bio: z.string().max(500).optional(),
  portfolio: z.array(CreatorPortfolioItemSchema).optional(),
});
export type CreatorProfileCreateInput = z.infer<typeof CreatorProfileCreateSchema>;

export const EditorPortfolioItemSchema = z.object({
  title: z.string().min(1).max(120),
  thumbnailUrl: z.string().url(),
  link: z.string().url(),
});
export type EditorPortfolioItem = z.infer<typeof EditorPortfolioItemSchema>;

export const EditorProfileSchema = z.object({
  id: z.string().regex(/^edt_/),
  userId: z.string().min(1),
  tools: z.array(z.string().min(1)).min(1),
  specialties: z.array(z.string().min(1)).min(1),
  turnaroundHours: z.number().int().positive(),
  pricePerReelInr: z.number().int().nonnegative(),
  ratingAvg: z.number().min(0).max(5).default(0),
  completedJobs: z.number().int().nonnegative().default(0),
  city: z.string().min(1),
  portfolio: z.array(EditorPortfolioItemSchema).default([]),
});
export type EditorProfile = z.infer<typeof EditorProfileSchema>;

export const BrandProfileSchema = z.object({
  id: z.string().regex(/^brd_/),
  userId: z.string().min(1),
  companyName: z.string().min(1).max(120),
  industry: z.string().min(1).max(80),
  city: z.string().min(1),
  companySize: z.enum(["1-10", "11-50", "51-200", "201-500", "501+"]),
  monthlyBudgetBandInr: z.object({
    min: z.number().int().nonnegative(),
    max: z.number().int().nonnegative(),
  }),
  website: z.string().url().optional().nullable(),
  logoUrl: z.string().url().optional().nullable(),
  verified: z.boolean().default(false),
  description: z.string().max(500).optional().nullable(),
});
export type BrandProfile = z.infer<typeof BrandProfileSchema>;

export const CampaignSchema = z.object({
  id: z.string().regex(/^cmp_/),
  brandId: z.string().regex(/^brd_/),
  title: z.string().min(3),
  niche: z.string(),
  platforms: z.array(PlatformSchema).min(1),
  objective: z.string().min(1).max(500),
  deliverables: z.array(
    z.object({ type: z.string().min(1).max(64), count: z.number().int().positive() }),
  ).min(1),
  budgetInr: z.number().positive(),
  deadline: z.string().datetime(),
  status: z.enum(["draft", "open", "in_progress", "completed"]),
  brief: z
    .object({
      objective: z.string().min(10),
      deliverables: z.array(z.string()).min(1),
      hooks: z.array(z.string()).default([]),
      tone: z.string().optional(),
    })
    .optional(),
  followerRange: z
    .object({
      min: z.number().int().nonnegative(),
      max: z.number().int().nonnegative(),
    })
    .optional(),
  applicantsCount: z.number().int().nonnegative().default(0),
  createdAt: z.string().datetime(),
});
export type Campaign = z.infer<typeof CampaignSchema>;

export const CampaignCreateSchema = CampaignSchema.omit({
  id: true,
  status: true,
  applicantsCount: true,
  createdAt: true,
});
export type CampaignCreateInput = z.infer<typeof CampaignCreateSchema>;

export const JobStatus = z.enum(["open", "in_progress", "closed"]);
export type JobStatus = z.infer<typeof JobStatus>;

export const JobDeliverableSchema = z.object({
  type: z.string().min(1).max(64),
  count: z.number().int().positive(),
});
export type JobDeliverable = z.infer<typeof JobDeliverableSchema>;

export const JobSchema = z.object({
  id: z.string().regex(/^job_/),
  brandId: z.string().regex(/^brd_/).optional().nullable(),
  brandName: z.string().min(1).max(120),
  title: z.string().min(3).max(160),
  objective: z.string().min(1).max(500),
  deliverables: z.array(JobDeliverableSchema).min(1),
  requiredSkills: z.array(z.string().min(1)).min(1),
  budgetInr: z.number().positive(),
  turnaroundHours: z.number().int().positive(),
  deadline: z.string().datetime(),
  status: JobStatus,
  applicantsCount: z.number().int().nonnegative().default(0),
  createdAt: z.string().datetime(),
});
export type Job = z.infer<typeof JobSchema>;

export const PageQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
export type PageQueryInput = z.infer<typeof PageQuery>;

export const JobListQuery = PageQuery.extend({
  status: JobStatus.optional(),
});
export type JobListQueryInput = z.infer<typeof JobListQuery>;

export const CreatorListQuery = PageQuery.extend({
  category: z.string().optional(),
  availableOnly: z.boolean().optional(),
});
export type CreatorListQuery = z.infer<typeof CreatorListQuery>;

export const BrandProfileCreateSchema = BrandProfileSchema.omit({ id: true });
export type BrandProfileCreateInput = z.infer<typeof BrandProfileCreateSchema>;

export const ApiMetaSchema = z.object({
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  total: z.number().int().nonnegative(),
});
export type ApiMeta = z.infer<typeof ApiMetaSchema>;

export type OkEnvelope<T> = {
  ok: true;
  data: T;
  meta: ApiMeta;
};

export type ApiErrorBody = {
  ok: false;
  error: {
    code: string;
    message: string;
    fields?: Record<string, string[]>;
  };
};

export type ApiResponse<T> = OkEnvelope<T> | ApiErrorBody;

export const AssignmentStageSchema = z.enum([
  "FUNDED_IN_ESCROW",
  "RAW_UPLOADED",
  "EDITING_IN_PROGRESS",
  "IN_REVIEW",
  "REVISION_REQUESTED",
  "APPROVED_RELEASED",
]);
export type AssignmentStage = z.infer<typeof AssignmentStageSchema>;

export const VideoVersionSchema = z.enum(["V1", "V2", "final"]);
export type VideoVersion = z.infer<typeof VideoVersionSchema>;

export const ReviewNoteSchema = z.object({
  id: z.string(),
  timestampSec: z.number().nonnegative(),
  authorRole: z.enum(["BRAND", "CREATOR", "EDITOR"]),
  comment: z.string().min(1).max(500),
  createdAtIst: z.string(),
});
export type ReviewNote = z.infer<typeof ReviewNoteSchema>;

export const EscrowSplitSchema = z.object({
  status: z.enum(["LOCKED", "RELEASED"]),
  totalBudgetInr: z.number().positive(),
  creatorPayoutInr: z.number().nonnegative(),
  editorPayoutInr: z.number().nonnegative(),
  platformFeeInr: z.number().nonnegative(),
  formattedTotal: z.string(),
  formattedCreator: z.string(),
  formattedEditor: z.string(),
  formattedPlatform: z.string(),
});
export type EscrowSplit = z.infer<typeof EscrowSplitSchema>;

export const UserCreateInput = z.object({
  email: z.string().email(),
  name: z.string().min(2).optional(),
  displayName: z.string().min(1).optional(),
  avatarUrl: z.string().url().optional().nullable(),
  role: Role,
  passwordHash: z.string(),
});
export type UserCreateInput = z.infer<typeof UserCreateInput>;