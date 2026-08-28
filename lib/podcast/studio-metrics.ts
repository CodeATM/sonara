/**
 * Podcast Studio — client-side duration/word math.
 *
 * Mirrors the server (`Server/src/podcast-generation/v2/speaking-rate.ts`,
 * `.../v2/duration.ts`) so the editor's live stats bar stays in sync with the
 * server's recomputed metrics without a round-trip. These are DISPLAY numbers
 * only — the persisted `wordCount`/`duration` are always the server's.
 */

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function wordsToSeconds(words: number, speakingRateWpm: number): number {
  if (words <= 0) return 0;
  return Math.round((words / speakingRateWpm) * 60);
}

export function totalBreakSeconds(breakDurationsSeconds: number[]): number {
  return breakDurationsSeconds.reduce((sum, seconds) => sum + seconds, 0);
}

export interface StudioLiveMetrics {
  spokenWords: number;
  spokenSeconds: number;
  breakSeconds: number;
  totalSeconds: number;
}

export interface StudioMetricSource {
  title: string;
  description: string;
  blocks: Array<{ dialogue: Array<{ text: string }> }>;
  transitions: Array<{ dialogue: Array<{ text: string }> }>;
  breaks: Array<{ durationSeconds: number }>;
  speakingRateWpm: number;
}

/** Recompute spoken/break/total runtime from the current working draft. */
export function computeStudioLiveMetrics(source: StudioMetricSource): StudioLiveMetrics {
  let spokenWords = countWords(source.title) + countWords(source.description);
  for (const block of source.blocks) {
    for (const line of block.dialogue) spokenWords += countWords(line.text);
  }
  for (const transition of source.transitions) {
    for (const line of transition.dialogue) spokenWords += countWords(line.text);
  }

  const spokenSeconds = wordsToSeconds(spokenWords, source.speakingRateWpm);
  const breakSeconds = totalBreakSeconds(source.breaks.map((b) => b.durationSeconds));

  return {
    spokenWords,
    spokenSeconds,
    breakSeconds,
    totalSeconds: spokenSeconds + breakSeconds,
  };
}

export function formatSeconds(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
