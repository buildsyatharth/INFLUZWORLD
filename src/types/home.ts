// src/types/home.ts — Zod schemas for the derived home page data (src/data/home.json).
import { z } from "zod";

export const LinkSchema = z.object({
  label: z.string().min(1),
  to: z.string().min(1),
});
export type Link = z.infer<typeof LinkSchema>;

export const ValuePropSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
});
export type ValueProp = z.infer<typeof ValuePropSchema>;

export const HowItWorksStepSchema = z.object({
  num: z.string().min(1),
  title: z.string().min(1),
  text: z.string().min(1),
});
export type HowItWorksStep = z.infer<typeof HowItWorksStepSchema>;

export const HowItWorksSchema = z.object({
  steps: z.array(HowItWorksStepSchema).min(1),
  trust: z.array(z.string().min(1)).min(1),
});
export type HowItWorks = z.infer<typeof HowItWorksSchema>;

export const AudiencePanelSchema = z.object({
  title: z.string().min(1),
  body: z.string().min(1),
  cta: LinkSchema,
});
export type AudiencePanel = z.infer<typeof AudiencePanelSchema>;

export const StatBandItemSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
});
export type StatBandItem = z.infer<typeof StatBandItemSchema>;

export const ClosingCtaSchema = z.object({
  title: z.string().min(1),
  accent: z.string().min(1),
  button: LinkSchema,
  bg: z.string().optional().nullable(),
});
export type ClosingCta = z.infer<typeof ClosingCtaSchema>;

export const NewsletterSchema = z.object({
  headline: z.string().min(1),
  body: z.string().min(1),
  button: LinkSchema,
});
export type Newsletter = z.infer<typeof NewsletterSchema>;

export const TalentTabSchema = z.object({
  label: z.string().min(1),
  value: z.enum(["creators", "editors"]),
});
export type TalentTab = z.infer<typeof TalentTabSchema>;

export const CreatorsSectionSchema = z.object({
  title: z.string().min(1),
  subline: z.string().min(1),
  tabs: z.array(TalentTabSchema).min(1),
});
export type CreatorsSection = z.infer<typeof CreatorsSectionSchema>;

export const FooterColumnSchema = z.object({
  heading: z.string().min(1),
  links: z.array(LinkSchema).min(1),
});
export type FooterColumn = z.infer<typeof FooterColumnSchema>;

export const FooterSchema = z.object({
  tagline: z.string().min(1),
  copyright: z.string().min(1),
  columns: z.array(FooterColumnSchema).min(1),
});
export type Footer = z.infer<typeof FooterSchema>;

export const HeroSchema = z.object({
  eyebrow: z.string().min(1),
  headlineLine1: z.string().min(1),
  accentPhrases: z.array(z.string().min(1)).min(1),
  subtext: z.string().min(1),
  cta: LinkSchema,
  poster: z.string().optional().nullable(),
});
export type Hero = z.infer<typeof HeroSchema>;

export const HomeDataSchema = z.object({
  hero: HeroSchema,
  nav: z.array(LinkSchema).min(1),
  menu: z.array(LinkSchema).min(1),
  valueProps: z.array(ValuePropSchema).min(1),
  howItWorks: HowItWorksSchema,
  audiencePanels: z.array(AudiencePanelSchema).min(1),
  statsBand: z.array(StatBandItemSchema).min(1),
  closingCta: ClosingCtaSchema,
  newsletter: NewsletterSchema,
  creators: CreatorsSectionSchema,
  footer: FooterSchema,
});
export type HomeData = z.infer<typeof HomeDataSchema>;