/**
 * Newsletter domain types (Phase 9).
 *
 * Mirror the backend contract in `Server/src/newsletter-generation/types.ts`,
 * `Server/src/newsletter-generation/schema.ts` and the `newsletters` table
 * response (`toNewsletterResponse`). The canonical document is the
 * NewsletterDraft — the editor and preview both derive from it; there is never
 * a second persistent representation. `wordCount` is server-computed during
 * normalization, so it is always trusted from the row (never from the model).
 *
 * Section/block content reuses the article block model (`ArticleBlock`) so the
 * editor projection and the provider contract stay consistent across content
 * types.
 */
import type { ArticleBlock } from "./articles";

// ── Versions ─────────────────────────────────────────────────────────────

export const NEWSLETTER_VERSION = "v1" as const;
export const NEWSLETTER_PLAN_VERSION = "v1" as const;
export const NEWSLETTER_CONFIG_VERSION = "v1" as const;
export const NEWSLETTER_PLAN_PROMPT_VERSION = "newsletter.plan.v1" as const;
export const NEWSLETTER_GENERATION_PROMPT_VERSION = "newsletter.generation.v1" as const;

export const NEWSLETTER_TARGET_LENGTHS = ["short", "medium", "long"] as const;
export type NewsletterTargetLength = (typeof NEWSLETTER_TARGET_LENGTHS)[number];

export const NEWSLETTER_MIN_SECTIONS = 1;
export const NEWSLETTER_MAX_SECTIONS = 8;
export const NEWSLETTER_DEFAULT_SECTIONS = 3;

// ── Newsletter configuration (drives the planning + generation calls) ────

export interface NewsletterConfig {
  version: typeof NEWSLETTER_CONFIG_VERSION;
  /** Sender display name (appears in the from line). */
  senderName: string;
  /** Editorial tone guidance. */
  tone: string;
  /** Intended readership. */
  audience: string;
  /** Desired edition length. */
  targetLength: NewsletterTargetLength;
  /** Number of sections the edition should contain (clamped 1..8). */
  sections: number;
  /** Optional creator direction. */
  additionalInstructions?: string;
}

// ── Newsletter plan (planning-call output) ───────────────────────────────

export interface NewsletterPlanSection {
  id: string;
  heading: string;
  purpose: string;
  keyPoints: string[];
  sourceIds: string[];
  approximateWordCount: number;
}

/** The canonical edition blueprint the draft is written from. */
export interface NewsletterPlan {
  version: typeof NEWSLETTER_PLAN_VERSION;
  promptVersion: typeof NEWSLETTER_PLAN_PROMPT_VERSION;
  title: string;
  subjectLine: string;
  previewText: string;
  intendedAudience: string;
  /** ORDER MATTERS — the writer follows it. */
  sections: NewsletterPlanSection[];
  estimatedWordCount: number;
}

// ── Newsletter draft (generation-call output / canonical document) ───────

export interface NewsletterSection {
  id: string;
  heading: string;
  blocks: ArticleBlock[];
  /** Rich HTML of the section heading (`<h2>`) as authored in the editor. */
  headingHtml?: string;
}

/** The canonical edition document — the persisted `content`. */
export interface NewsletterDraft {
  version: typeof NEWSLETTER_VERSION;
  promptVersion: typeof NEWSLETTER_GENERATION_PROMPT_VERSION;
  title: string;
  subjectLine: string;
  previewText: string;
  sections: NewsletterSection[];
  /** SERVER-COMPUTED — never trusted from the model. */
  wordCount: number;
}

// ── Newsletter resource (the current edition for a Project) ──────────────

export type NewsletterStatus = "draft" | "ready" | "failed";

export interface NewsletterResource {
  id: string;
  userId: string;
  projectId: string;
  /** Provenance: the generation whose completed result produced this edition. */
  generationId: string | null;
  status: NewsletterStatus;
  title: string | null;
  subjectLine: string | null;
  content: NewsletterDraft | null;
  /** Plan snapshot taken from the generation input (regeneration contract). */
  plan: NewsletterPlan | null;
  /** Config snapshot taken from the generation input (regeneration contract). */
  config: NewsletterConfig | null;
  /** Generation count — 1 on create, bumped ONLY by regeneration (never edits). */
  documentVersion: number;
  /** Nulled by every save — describes the snapshot the last validation ran on. */
  validationReport: NewsletterQualityReport | null;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

// ── Preview (server-rendered shared email template) ─────────────────────

/**
 * The rendered newsletter edition preview. `html` is produced server-side by
 * the shared `NewsletterEdition` template (the exact markup a send would email)
 * and rendered in an isolated, sandboxed iframe.
 */
export interface NewsletterPreviewResult {
  html: string;
  senderName: string;
  subjectLine: string;
  previewText: string;
}

// ── Quality report (deterministic post-generation / post-edit review) ────

export const NEWSLETTER_QUALITY_REPORT_VERSION = "v1" as const;

export const NEWSLETTER_QUALITY_CATEGORIES = [
  "STRUCTURE",
  "LENGTH",
  "SOURCE",
  "EMAIL",
  "EDITORIAL",
] as const;

export type NewsletterQualityCategory = (typeof NEWSLETTER_QUALITY_CATEGORIES)[number];

export const NEWSLETTER_QUALITY_SEVERITIES = ["error", "warning", "info"] as const;
export type NewsletterQualitySeverity = (typeof NEWSLETTER_QUALITY_SEVERITIES)[number];

export interface NewsletterQualityIssue {
  /** Stable, machine-readable code (e.g. `MISSING_SECTION`, `UNKNOWN_SOURCE_ID`). */
  id: string;
  severity: NewsletterQualitySeverity;
  category: NewsletterQualityCategory;
  message: string;
  /** Human-friendly location, e.g. `sections[sec-2].blocks[0]`. */
  location?: string;
}

export type NewsletterQualityStatus = "ready" | "warning" | "blocked";
export type NewsletterReadiness = "NOT_READY" | "READY_WITH_WARNINGS" | "READY";

export interface NewsletterQualityCounts {
  error: number;
  warning: number;
  info: number;
}

export interface NewsletterQualityWordBudget {
  targetWords: number;
  minWords: number;
  maxWords: number;
}

export interface NewsletterQualityReport {
  version: typeof NEWSLETTER_QUALITY_REPORT_VERSION;
  status: NewsletterQualityStatus;
  readiness: NewsletterReadiness;
  issues: NewsletterQualityIssue[];
  counts: NewsletterQualityCounts;
  /** Server-computed word count of the edition this report describes. */
  wordCount: number;
  /** The length window the edition was measured against. */
  budget: NewsletterQualityWordBudget;
  /** True when the length window came from a fallback (no plan). */
  budgetEstimated: boolean;
  /** Present when the report was produced against an edition plan. */
  planVerified: boolean;
  /** Present when a source set was available for citation checking. */
  sourcesVerified: boolean;
  validatedAt: string;
  durationMs: number;
}