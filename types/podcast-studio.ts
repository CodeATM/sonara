/**
 * Podcast Script Studio (v2 engine) domain types.
 *
 * Mirror the backend contract in `Server/src/podcast-generation/v2/types.ts`,
 * `.../v2/schemas.ts`, `.../v2/validation.ts` and the `podcast_scripts` table
 * response. The canonical document is the `PodcastStudioScript` (version `v2`)
 * — the studio editor and preview both derive from it; there is never a second
 * persistent representation. `wordCount` and `duration` are server-computed
 * during assembly, so they are always trusted from the row (never from the
 * model).
 */

import type {
  PodcastDialogueLine,
  PodcastQualityCounts,
  PodcastQualityIssue,
  PodcastReadiness,
  PodcastQualityStatus,
  PodcastQualityWordBudget,
} from "./podcast-scripts";

// ── Versions ─────────────────────────────────────────────────────────────

export const PODCAST_STUDIO_VERSION = "v2" as const;
export const PODCAST_STUDIO_PROMPT_VERSION = "podcast.script.v2" as const;

export const PODCAST_STUDIO_MAX_HOSTS = 4;
export const PODCAST_STUDIO_MAX_TOPICS = 25;
export const PODCAST_STUDIO_MAX_CLUSTERS = 10;
export const PODCAST_STUDIO_MAX_BLOCKS = 12;
export const PODCAST_STUDIO_MAX_BREAKS = 5;
export const PODCAST_STUDIO_MIN_BREAK_SECONDS = 5;
export const PODCAST_STUDIO_MAX_BREAK_SECONDS = 180;
export const PODCAST_STUDIO_DEFAULT_BREAK_SECONDS = 15;
export const PODCAST_STUDIO_MIN_LINGUISTIC_INTENSITY = 1;
export const PODCAST_STUDIO_MAX_LINGUISTIC_INTENSITY = 5;

export const PODCAST_STUDIO_LINGUISTIC_STYLES = [
  "standard",
  "casual",
  "conversational",
  "street",
  "professional",
  "custom",
] as const;

export type PodcastStudioLinguisticStyle = (typeof PODCAST_STUDIO_LINGUISTIC_STYLES)[number];

// ── Hosts / speakers ─────────────────────────────────────────────────────

export interface PodcastStudioHost {
  id: string;
  name: string;
  role: string;
  personality: string;
  speakingStyle: string;
  gender?: string;
  occupation?: string;
  specialization?: string;
}

/** The spec's explicit speaker contract (`speakers[]`) mapped onto hosts. */
export interface PodcastStudioSpeakerInput {
  id?: string;
  name: string;
  gender?: string;
  occupation?: string;
  specialization?: string;
  personality?: string;
  speakingStyle?: string;
}

// ── Configuration (v2 = v1 config superset) ─────────────────────────────

export interface PodcastStudioConfig {
  version: "v1";
  hosts: PodcastStudioHost[];
  tone: string;
  audience: string;
  episodeLengthMinutes: number;
  language: string;
  conversationStyle: string;
  energy: number;
  perspective: string;
  introStyle: string;
  outroStyle: string;
  additionalInstructions?: string;
  speakingRateWpm: number;
  durationMinutes: number;
  breakCount: number;
  breakDurationSeconds: number;
  targetWordCount?: number;
  audienceDescription?: string;
  linguisticStyle: string;
  linguisticIntensity: number;
  durationToleranceFraction: number;
}

// ── Canonical v2 script ─────────────────────────────────────────────────

export interface PodcastStudioTopic {
  topicId: string;
  title: string;
  summary: string;
  sourceIds: string[];
}

export type PodcastStudioBlockKind = "intro" | "discussion" | "outro";

export interface PodcastStudioBlock {
  blockId: string;
  kind: PodcastStudioBlockKind;
  title: string;
  summary: string;
  sourceIds: string[];
  dialogue: PodcastDialogueLine[];
}

export interface PodcastStudioTransition {
  version: typeof PODCAST_STUDIO_VERSION;
  transitionId: string;
  fromBlockId: string;
  toBlockId: string;
  dialogue: PodcastDialogueLine[];
}

export interface PodcastStudioBreak {
  breakId: string;
  type: "break";
  position: { afterBlockId: string };
  durationSeconds: number;
}

export interface PodcastStudioDurationAdjustment {
  applied: "none" | "trimmed" | "expanded";
  reason: string;
  beforeTotalSeconds: number;
  afterTotalSeconds: number;
  removedLines: number;
}

export interface PodcastStudioDuration {
  spokenWords: number;
  spokenSeconds: number;
  breakSeconds: number;
  totalSeconds: number;
  speakingRateWpm: number;
  adjustment?: PodcastStudioDurationAdjustment;
}

/** The canonical structured episode script produced by the v2 engine. */
export interface PodcastStudioScript {
  version: typeof PODCAST_STUDIO_VERSION;
  promptVersion: typeof PODCAST_STUDIO_PROMPT_VERSION;
  title: string;
  description: string;
  hosts: PodcastStudioHost[];
  topics: PodcastStudioTopic[];
  blocks: PodcastStudioBlock[];
  transitions: PodcastStudioTransition[];
  breaks: PodcastStudioBreak[];
  wordCount: number;
  duration: PodcastStudioDuration;
}

// ── Script resource (row — same shape as the v1 resource, content is v2) ──

export interface PodcastStudioResource {
  id: string;
  userId: string;
  projectId: string;
  generationId: string | null;
  status: "draft" | "ready" | "failed";
  title: string | null;
  content: PodcastStudioScript | null;
  plan: unknown | null;
  config: PodcastStudioConfig | null;
  documentVersion: number;
  validationReport: PodcastStudioQualityReport | null;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

// ── Quality report (v2 = superset of the v1 deterministic report) ────────

export interface PodcastStudioQualityReport {
  version: "v2";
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
  /** v2 extras (superset of the v1 report). */
  targetTotalSeconds: number;
  actualTotalSeconds: number;
  spokenSeconds: number;
  breakSeconds: number;
}

// ── Version history ─────────────────────────────────────────────────────

export interface PodcastStudioVersion {
  id: string;
  publicId: string;
  documentVersion: number | null;
  title: string | null;
  wordCount: number;
  label: string;
  isCurrent: boolean;
  isRegeneration: boolean;
  brief: string | null;
  createdAt: string;
  result: PodcastStudioScript | null;
}

export interface PodcastStudioVersionsResult {
  versions: PodcastStudioVersion[];
}

// ── Regeneration scope ──────────────────────────────────────────────────

export type PodcastStudioRegenerationScope =
  | { type: "episode" }
  | { type: "block"; blockId: string }
  | { type: "duration" };

// ── Engine stages (the real v2 pipeline, surfaced for progress) ─────────

export const PODCAST_STUDIO_STAGES = [
  { id: "sources", label: "Preparing sources" },
  { id: "topics", label: "Discovering topics" },
  { id: "clusters", label: "Clustering the agenda" },
  { id: "structure", label: "Structuring the episode" },
  { id: "speakers", label: "Planning speaker perspectives" },
  { id: "dialogue", label: "Writing host dialogue" },
  { id: "transitions", label: "Smoothing transitions" },
  { id: "breaks", label: "Placing breaks" },
  { id: "duration", label: "Tuning duration" },
  { id: "finalize", label: "Finalizing the script" },
] as const;

export type PodcastStudioStageId = (typeof PODCAST_STUDIO_STAGES)[number]["id"];
