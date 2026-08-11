/**
 * Canonical PodcastScript ↔ editor-HTML conversion.
 *
 * The stored representation is ALWAYS the canonical PodcastScript (no second
 * representation / no Markdown / no AI pass). Tiptap edits an HTML projection
 * of that script; on save the projection is converted back to the canonical
 * model deterministically:
 *   - `<h1>` -> script.title
 *   - `<p class="description">` -> script.description
 *   - `<h2 data-segment-type="...">` -> a segment (id derived from the heading)
 *   - `<p class="podcast-dialogue" data-speaker-id="..." data-source-ids="...">`
 *     -> a dialogue line (speaker + text + source refs)
 *
 * `wordCount` and `durationEstimate` are always recomputed here the same way
 * the server's `normalizePodcastScript` does (see
 * `Server/src/podcast-generation/normalize.ts`) so the client never trusts the
 * model.
 *
 * These functions are pure (DOMParser/global `document` only) so they are unit
 * testable under jsdom.
 */

import type {
  PodcastConfig,
  PodcastDialogueLine,
  PodcastDurationEstimate,
  PodcastScript,
  PodcastSegment,
  PodcastSegmentType,
} from "@/types/podcast-scripts";
import {
  PODCAST_SCRIPT_PROMPT_VERSION,
  PODCAST_SCRIPT_VERSION,
  DEFAULT_SPEAKING_RATE_WPM,
} from "@/types/podcast-scripts";

function hasDom(): boolean {
  return typeof document !== "undefined";
}

function parseHtml(html: string): HTMLDivElement | null {
  if (!hasDom()) return null;
  const container = document.createElement("div");
  container.innerHTML = html;
  return container;
}

/** Strip redundant whitespace while preserving sentence separation. */
export function normalizeProse(text: string): string {
  return text
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\s+([.,!?;:])/g, "$1");
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

/** Estimate runtime minutes from a word count at a speaking rate. */
export function estimatePodcastDuration(
  wordCount: number,
  speakingRateWpm: number = DEFAULT_SPEAKING_RATE_WPM,
): PodcastDurationEstimate {
  const minutes = speakingRateWpm > 0 ? Math.max(1, Math.round(wordCount / speakingRateWpm)) : 1;
  return { minutes, wordCount, speakingRateWpm };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Split a heading string into a stable-ish segment id. */
export function headingToSegmentId(heading: string, index: number): string {
  const slug = heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return slug || `segment-${index + 1}`;
}

export function segmentTypeLabel(type: PodcastSegmentType): string {
  switch (type) {
    case "cold_open":
      return "Cold Open";
    case "topic_introduction":
      return "Introduction";
    case "discussion":
      return "Discussion";
    case "contrasting_point":
      return "Contrasting Point";
    case "deeper_discussion":
      return "Deeper Discussion";
    case "takeaway":
      return "Takeaway";
    case "outro":
      return "Outro";
    default:
      return type;
  }
}

function dialogueLineHtml(line: PodcastDialogueLine): string {
  const sourceIds = (line.sourceIds ?? []).join(",");
  return `<p data-type="podcast-dialogue" data-speaker-id="${escapeHtml(line.speakerId)}"${
    sourceIds ? ` data-source-ids="${escapeHtml(sourceIds)}"` : ""
  }>${escapeHtml(line.text)}</p>`;
}

/**
 * Convert the canonical script to an HTML projection for the Tiptap editor.
 * Dialogue lines carry the speaker id + source refs as data attributes.
 */
export function scriptToHtml(script: PodcastScript): string {
  const parts: string[] = [];
  parts.push(`<h1>${escapeHtml(script.title)}</h1>`);
  if (script.description) parts.push(`<p class="description">${escapeHtml(script.description)}</p>`);

  for (const segment of script.segments) {
    parts.push(`<h2 data-segment-type="${escapeHtml(segment.type)}">${escapeHtml(
      segmentTypeLabel(segment.type),
    )}</h2>`);
    for (const line of segment.dialogue) parts.push(dialogueLineHtml(line));
  }

  return parts.join("\n");
}

interface ParsedLine {
  speakerId: string;
  text: string;
  sourceIds: string[];
}

function elementToDialogueLine(el: Element): ParsedLine | null {
  if (el.tagName.toLowerCase() !== "p") return null;
  if (el.getAttribute("data-type") !== "podcast-dialogue") return null;
  const sourceIds = (el.getAttribute("data-source-ids") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    speakerId: el.getAttribute("data-speaker-id") ?? "",
    text: el.textContent ?? "",
    sourceIds,
  };
}

function segmentIdFromHeading(heading: string, index: number): string {
  return headingToSegmentId(heading, index);
}

/**
 * Convert editor HTML back to a canonical PodcastScript.
 *
 * `previous` supplies version/promptVersion, the hosts roster and the speaking
 * rate (fields that have no HTML projection) so edits never corrupt them.
 */
export function htmlToScript(
  html: string,
  previous?: Pick<PodcastScript, "version" | "promptVersion" | "hosts" | "durationEstimate">,
): PodcastScript {
  const root = parseHtml(html);

  let title = "";
  let description = "";
  const segments: PodcastSegment[] = [];
  let currentSegment: PodcastSegment | null = null;
  let segmentIndex = 0;

  const walk = (container: Element | null) => {
    if (!container) return;
    for (const child of Array.from(container.children)) {
      const tag = child.tagName.toLowerCase();

      if (tag === "h1") {
        title = child.textContent ?? "";
        continue;
      }

      if (tag === "p" && child.classList.contains("description")) {
        description = child.textContent ?? "";
        continue;
      }

      if (tag === "h2") {
        const typeAttr = child.getAttribute("data-segment-type");
        const heading = child.textContent ?? "";
        currentSegment = {
          id: segmentIdFromHeading(heading, segmentIndex),
          type: (typeAttr as PodcastSegmentType) || "discussion",
          order: segmentIndex + 1,
          dialogue: [],
        };
        segments.push(currentSegment);
        segmentIndex += 1;
        continue;
      }

      const line = elementToDialogueLine(child);
      if (line) {
        const normalized = normalizeDialogueLine(line);
        if (normalized && currentSegment) {
          currentSegment.dialogue.push(normalized);
        }
        continue;
      }
    }
  };

  walk(root);

  const hosts = previous?.hosts?.length ? previous.hosts : [];
  const speakingRateWpm =
    previous?.durationEstimate?.speakingRateWpm ?? DEFAULT_SPEAKING_RATE_WPM;

  let wordCount = countWords(title);
  wordCount += countWords(description);
  for (const segment of segments) {
    for (const line of segment.dialogue) wordCount += countWords(line.text);
  }

  return {
    version: previous?.version ?? PODCAST_SCRIPT_VERSION,
    promptVersion: previous?.promptVersion ?? PODCAST_SCRIPT_PROMPT_VERSION,
    title: normalizeProse(title) || "Untitled episode",
    description: normalizeProse(description),
    hosts,
    segments,
    wordCount,
    durationEstimate: estimatePodcastDuration(wordCount, speakingRateWpm),
  };
}

/** Normalize a dialogue line; returns `null` when it becomes empty. */
export function normalizeDialogueLine(line: {
  speakerId: string;
  text: string;
  sourceIds?: string[];
}): PodcastDialogueLine | null {
  const text = normalizeProse(line.text);
  if (!text) return null;
  return {
    speakerId: line.speakerId.trim(),
    text,
    sourceIds: (line.sourceIds ?? []).map((id) => id.trim()).filter((id) => id.length > 0),
  };
}

/**
 * Build a blank canonical script for manual authoring from a config — one
 * intro segment with a single dialogue line from the first host.
 */
export function emptyScript(config?: PodcastConfig, title = "Untitled episode"): PodcastScript {
  const hosts = (config?.hosts ?? []).map((host) => ({
    id: host.id,
    name: host.name,
    role: host.role,
    personality: host.personality,
    speakingStyle: host.speakingStyle,
  }));
  const speakingRateWpm = config?.speakingRateWpm ?? DEFAULT_SPEAKING_RATE_WPM;

  const script: PodcastScript = {
    version: PODCAST_SCRIPT_VERSION,
    promptVersion: PODCAST_SCRIPT_PROMPT_VERSION,
    title,
    description: "",
    hosts,
    segments: [
      {
        id: headingToSegmentId("Introduction", 0),
        type: "topic_introduction",
        order: 1,
        dialogue: hosts[0]
          ? [{ speakerId: hosts[0].id, text: "", sourceIds: [] }]
          : [],
      },
    ],
    wordCount: countWords(title),
    durationEstimate: estimatePodcastDuration(countWords(title), speakingRateWpm),
  };
  return script;
}
