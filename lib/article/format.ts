/**
 * Shared inline-formatting helpers for the article editor projection
 * (`convert.ts`) and the read-mode preview (`render.ts`). Both must render the
 * SAME canonical draft identically, so escaping, URL linkification and heading
 * level normalization live in ONE place.
 *
 * Heading contract: a section's own heading renders as `<h2>`; heading blocks
 * render as `<h3>`..`<h6>`. A block-level 2 (or missing/out-of-range level) is
 * clamped to 3 so it can never collide with a section boundary on re-save.
 */

/** Escape text for safe HTML output. */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Bare URL → clickable anchor (applied AFTER escaping so the href is safe).
 * Trailing sentence punctuation (period/comma/etc.) is kept OUT of the href and
 * re-appended as plain text so links stay clean and the text round-trips.
 */
export function linkifyText(text: string): string {
  return text.replace(/https?:\/\/[^\s<>"']+/g, (match) => {
    const clean = match.replace(/[.,;:!?]+$/, "");
    const trailing = match.slice(clean.length);
    return `<a href="${clean}" target="_blank" rel="noopener noreferrer">${clean}</a>${trailing}`;
  });
}

/** Canonical block-heading level: an integer in 3..6, else 3. */
export function headingLevel(level: number | undefined): number {
  const value = typeof level === "number" ? Math.trunc(level) : 0;
  return value >= 3 && value <= 6 ? value : 3;
}
