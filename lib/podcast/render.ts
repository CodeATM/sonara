/**
 * Sanitized podcast script preview renderer.
 *
 * The preview renders from the SAME canonical PodcastScript the editor edits —
 * never from raw HTML. Building the markup structurally (no
 * dangerouslySetInnerHTML of arbitrary strings) means scripts, event handlers
 * and unknown tags can never reach the DOM. Dialogue lines are rendered as a
 * speaker + text two-column "screenplay" layout; source refs are surfaced as a
 * compact citation footer.
 */
import type { PodcastScript } from "@/types/podcast-scripts";
import { segmentTypeLabel } from "./convert";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export interface PodcastPreviewHtml {
  html: string;
  wordCount: number;
  durationMinutes: number;
  sourceCount: number;
}

/** Build the sanitized preview markup from a canonical script. */
export function renderPodcastPreview(script: PodcastScript): PodcastPreviewHtml {
  const parts: string[] = [];
  let sourceCount = 0;

  parts.push(`<h1>${escapeHtml(script.title)}</h1>`);
  if (script.description) parts.push(`<p class="episode-description">${escapeHtml(script.description)}</p>`);

  // Host roster strip.
  parts.push('<div class="hosts">');
  for (const host of script.hosts) {
    parts.push(
      `<div class="host"><span class="host-name">${escapeHtml(host.name)}</span>` +
        `<span class="host-role">${escapeHtml(host.role)}</span></div>`,
    );
  }
  parts.push("</div>");

  for (const segment of script.segments) {
    parts.push(`<h2 class="segment-heading">${escapeHtml(segmentTypeLabel(segment.type))}</h2>`);
    parts.push('<div class="dialogue">');
    for (const line of segment.dialogue) {
      const speaker = script.hosts.find((h) => h.id === line.speakerId);
      const speakerName = speaker ? speaker.name : line.speakerId;
      const sourceCountForLine = line.sourceIds?.length ?? 0;
      sourceCount += sourceCountForLine;
      const sourceBadge =
        sourceCountForLine > 0
          ? `<span class="source-badge">[ ${sourceCountForLine} source${sourceCountForLine === 1 ? "" : "s"} ]</span>`
          : "";
      parts.push(
        `<div class="line"><span class="speaker">${escapeHtml(speakerName)}</span>` +
          `<span class="speech">${escapeHtml(line.text)}${sourceBadge}</span></div>`,
      );
    }
    parts.push("</div>");
  }

  return {
    html: parts.join("\n"),
    wordCount: script.wordCount,
    durationMinutes: script.durationEstimate.minutes,
    sourceCount,
  };
}
