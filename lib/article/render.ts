/**
 * Sanitized article preview renderer (Phase 5).
 *
 * The preview renders from the SAME canonical ArticleDraft the editor edits —
 * never from raw HTML. Building the markup structurally (no
 * dangerouslySetInnerHTML of arbitrary strings) means scripts, event
 * handlers and unknown tags can never reach the DOM. Inline source-reference
 * nodes are rendered as badge text (no provenance leak), and `sourceIds` are
 * surfaced as a compact citation footer.
 */
import type { ArticleBlock, ArticleDraft } from "@/types/articles";
import { countWords } from "./convert";
import { escapeHtml, linkifyText, headingLevel } from "./format";

function blockClassName(block: ArticleBlock): string {
  switch (block.kind) {
    case "callout":
      return "class=\"callout\"";
    case "code":
      return "class=\"code-block\"";
    default:
      return "";
  }
}

function blockToHtml(block: ArticleBlock): string {
  const sourceCount = block.sourceIds?.length ?? (block.sourceId ? 1 : 0);
  const sourceBadge =
    sourceCount > 0
      ? `<span class="source-badge">[ ${sourceCount} source${sourceCount === 1 ? "" : "s"} ]</span>`
      : "";

  switch (block.kind) {
    case "paragraph":
      return `<p ${blockClassName(block)}>${linkifyText(escapeHtml(block.text ?? ""))}${sourceBadge}</p>`;
    case "heading": {
      const level = headingLevel(block.level);
      return `<h${level}>${escapeHtml(block.text ?? "")}</h${level}>`;
    }
    case "quote":
      return `<blockquote>${linkifyText(escapeHtml(block.text ?? ""))}${sourceBadge}</blockquote>`;
    case "list": {
      const items = (block.items ?? []).map((item) => `<li>${linkifyText(escapeHtml(item))}</li>`).join("");
      return `<ul>${items}</ul>`;
    }
    case "code":
      return `<pre ${blockClassName(block)}><code>${escapeHtml(block.text ?? "")}</code></pre>`;
    case "divider":
      return "<hr>";
    case "callout":
      return `<p ${blockClassName(block)}>${linkifyText(escapeHtml(block.text ?? ""))}${sourceBadge}</p>`;
    default:
      return "";
  }
}

export interface ArticlePreviewHtml {
  html: string;
  wordCount: number;
  sourceCount: number;
}

/** Build the sanitized preview markup from a canonical draft. */
export function renderArticlePreview(draft: ArticleDraft): ArticlePreviewHtml {
  const parts: string[] = [];
  let sourceCount = 0;

  if (draft.subtitle) parts.push(`<p class="subtitle">${escapeHtml(draft.subtitle)}</p>`);
  if (draft.summary) parts.push(`<p class="summary">${escapeHtml(draft.summary)}</p>`);

  for (const section of draft.sections) {
    parts.push(`<h2>${escapeHtml(section.heading)}</h2>`);
    for (const block of section.blocks) {
      parts.push(blockToHtml(block));
      sourceCount += block.sourceIds?.length ?? (block.sourceId ? 1 : 0);
    }
  }

  return {
    html: parts.join("\n"),
    wordCount: draft.wordCount || countWords(draft.title),
    sourceCount,
  };
}
