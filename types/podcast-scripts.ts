/**
 * Podcast Script domain types.
 *
 * Mirror the backend contract in `Server/src/podcast-generation/types.ts`,
 * `Server/src/podcast-generation/schema.ts` and the `podcast_scripts` table
 * response (`toPodcastScriptResponse`). The canonical document is the
 * PodcastScript — the editor and preview both derive from it; there is never a
 * second persistent representation. `wordCount` and `durationEstimate` are
 * server-computed during normalization, so they are always trusted from the
 * row (never from the model).
 */

// ── Versions ─────────────────────────────────────────────────────────────

export const PODCAST_SCRIPT_VERSION = "v1" as const;
export const PODCAST_PLAN_VERSION = "v1" as const;
export const PODCAST_PLAN_PROMPT_VERSION = "podcast.plan.v1" as const;
export const PODCAST_SCRIPT_PROMPT_VERSION = "podcast.script.v1" as const;

export const PODCAST_MIN_HOSTS = 1;
export const PODCAST_MAX_HOSTS = 4;
export const PODCAST_MIN_EPISODE_MINUTES = 5;
export const PODCAST_MAX_EPISODE_MINUTES = 60;
export const DEFAULT_EPISODE_LENGTH_MINUTES = 15;
export const DEFAULT_SPEAKING_RATE_WPM = 150;

// ── Podcast configuration (drives the planning + script calls) ──────────

export const PODCAST_CONFIG_VERSION = "v1" as const;

export interface PodcastHostConfig {
  id: string;
  name: string;
  role: string;
  personality: string;
  speakingStyle: string;
}

/** The effective podcast settings sent as `input.podcastConfig`. */
export interface PodcastConfig {
  version: typeof PODCAST_CONFIG_VERSION;
  hosts: PodcastHostConfig[];
  tone: string;
  audience: string;
  /** Target episode length in minutes (drives the word budget). */
  episodeLengthMinutes: number;
  language: string;
  conversationStyle: string;
  /** 1..100 — conversational energy. */
  energy: number;
  perspective: string;
  introStyle: string;
  outroStyle: string;
  additionalInstructions?: string;
  /** Assumed speaking rate used to estimate runtime. */
  speakingRateWpm: number;
}

// ── Podcast script plan (planning-call output) ──────────────────────────

export const PODCAST_SEGMENT_TYPES = [
  "cold_open",
  "topic_introduction",
  "discussion",
  "contrasting_point",
  "deeper_discussion",
  "takeaway",
  "outro",
] as const;

export type PodcastSegmentType = (typeof PODCAST_SEGMENT_TYPES)[number];

export interface PodcastSegmentPlan {
  id: string;
  type: PodcastSegmentType;
  purpose: string;
  talkingPoints: string[];
  sourceIds: string[];
}

export interface PodcastKeyPoint {
  id: string;
  statement: string;
  sourceIds: string[];
}

export interface PodcastSourceMapping {
  sourceId: string;
  segmentId: string;
  role: string;
}

export interface PodcastPlanOpening {
  direction: string;
  sourceIds: string[];
}

export interface PodcastPlanEnding {
  direction: string;
  sourceIds: string[];
}

/** The canonical episode blueprint the script is written from. */
export interface PodcastScriptPlan {
  version: typeof PODCAST_PLAN_VERSION;
  promptVersion: typeof PODCAST_PLAN_PROMPT_VERSION;
  title: string;
  premise: string;
  opening: PodcastPlanOpening;
  segments: PodcastSegmentPlan[];
  keyPoints: PodcastKeyPoint[];
  sourceMappings: PodcastSourceMapping[];
  ending: PodcastPlanEnding;
  estimatedDurationMinutes: number;
}

// ── Podcast script (script-call output / canonical document) ────────────

/** A single host dialogue turn. */
export interface PodcastDialogueLine {
  speakerId: string;
  text: string;
  /** Evidence refs backing this turn (must exist in the evidence pack). */
  sourceIds: string[];
}

/** A realized episode segment (mirrors the plan segment id 1:1). */
export interface PodcastSegment {
  id: string;
  type: PodcastSegmentType;
  /** 1-based position in the episode (server-assigned during normalization). */
  order: number;
  dialogue: PodcastDialogueLine[];
}

/** The host roster on the canonical document (echoed from the config). */
export interface PodcastHost {
  id: string;
  name: string;
  role: string;
  personality: string;
  speakingStyle: string;
}

export interface PodcastDurationEstimate {
  minutes: number;
  wordCount: number;
  speakingRateWpm: number;
}

/** The canonical structured episode script. */
export interface PodcastScript {
  version: typeof PODCAST_SCRIPT_VERSION;
  promptVersion: typeof PODCAST_SCRIPT_PROMPT_VERSION;
  title: string;
  description: string;
  hosts: PodcastHost[];
  segments: PodcastSegment[];
  wordCount: number;
  durationEstimate: PodcastDurationEstimate;
}

// ── Podcast script resource (the current script for a Project) ──────────

export type PodcastScriptStatus = "draft" | "ready" | "failed";

export interface PodcastScriptResource {
  id: string;
  userId: string;
  projectId: string;
  /** Provenance: the generation whose completed result produced this script. */
  generationId: string | null;
  status: PodcastScriptStatus;
  title: string | null;
  content: PodcastScript | null;
  /** Plan snapshot taken from the generation input (regeneration contract). */
  plan: PodcastScriptPlan | null;
  /** Config snapshot taken from the generation input (regeneration contract). */
  config: PodcastConfig | null;
  /** Optimistic-concurrency counter — echoed back on every save. */
  documentVersion: number;
  /** Nulled by every save — describes the snapshot the last validation ran on. */
  validationReport: PodcastQualityReport | null;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

// ── Quality report (deterministic post-generation / post-edit review) ────

export const PODCAST_QUALITY_REPORT_VERSION = "v1" as const;

export const PODCAST_QUALITY_CATEGORIES = [
  "STRUCTURE",
  "CONFIGURATION",
  "CONTENT",
  "LENGTH",
  "DIALOGUE",
] as const;

export type PodcastQualityCategory = (typeof PODCAST_QUALITY_CATEGORIES)[number];

export const PODCAST_QUALITY_SEVERITIES = ["error", "warning", "info"] as const;
export type PodcastQualitySeverity = (typeof PODCAST_QUALITY_SEVERITIES)[number];

export interface PodcastQualityIssue {
  /** Stable, machine-readable code (e.g. `UNKNOWN_SPEAKER`, `MISSING_SEGMENT`). */
  id: string;
  severity: PodcastQualitySeverity;
  category: PodcastQualityCategory;
  message: string;
  /** Human-friendly location, e.g. `segments[seg-2].dialogue[0]`. */
  location?: string;
}

export type PodcastQualityStatus = "ready" | "warning" | "blocked";
export type PodcastReadiness = "NOT_READY" | "READY_WITH_WARNINGS" | "READY";

export interface PodcastQualityCounts {
  error: number;
  warning: number;
  info: number;
}

export interface PodcastQualityWordBudget {
  targetWords: number;
  minWords: number;
  maxWords: number;
  targetMinutes: number;
}

export interface PodcastQualityReport {
  version: typeof PODCAST_QUALITY_REPORT_VERSION;
  status: PodcastQualityStatus;
  readiness: PodcastReadiness;
  issues: PodcastQualityIssue[];
  counts: PodcastQualityCounts;
  wordCount: number;
  durationEstimate: { minutes: number; wordCount: number; speakingRateWpm: number };
  budget: PodcastQualityWordBudget;
  budgetEstimated: boolean;
  planVerified: boolean;
  sourcesVerified: boolean;
  validatedAt: string;
  durationMs: number;
}
