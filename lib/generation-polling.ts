/**
 * Shared generation polling with staleness + hard timeouts.
 *
 * The client polls `GET /api/generations/:id` until a generation settles.
 * Without a bound, a generation that the worker never picks up (e.g. the
 * BullMQ worker's Redis connection is down) spins forever with no error
 * surfaced to the UI. This helper guarantees every poll terminates:
 *
 *  - `stallMs`  — if the generation sits in the SAME non-terminal status for
 *    this long (no `queued -> processing` transition), the worker almost
 *    certainly isn't consuming the queue → fail with a descriptive error.
 *  - `timeoutMs` — hard cap on total wall-clock wait time regardless of
 *    status changes.
 *
 * Returns the settled `Generation` on `completed`. On `failed`/`cancelled`
 * it throws a plain `Error` (the generation is definitively done). On a
 * stall/hard timeout it throws `GenerationTimeoutError` — the generation is
 * STILL RUNNING server-side, so callers must NOT treat this as terminal and
 * should offer to keep polling the same `generationId` instead of starting a
 * new run. Never returns a live status.
 */
import { getGeneration } from "@/services/generations";
import type { Generation } from "@/types/articles";

const DEFAULT_POLL_INTERVAL_MS = 2000;
const DEFAULT_TIMEOUT_MS = 10 * 60 * 1000;
const DEFAULT_STALL_MS = 5 * 60 * 1000; // 5 minutes — podcast generation can take several minutes

export interface PollGenerationOptions {
  pollIntervalMs?: number;
  /** Hard cap on total wait time (ms). Default 10 minutes. */
  timeoutMs?: number;
  /** Max time (ms) the generation may stay in one non-terminal status. Default 90s. */
  stallMs?: number;
  onProgress?: (generation: Generation) => void;
  signal?: AbortSignal;
}

export type GenerationTimeoutReason = "stall" | "timeout";

/**
 * The poll gave up, but the generation did NOT finish — it is still queued or
 * processing on the server. The worker continues regardless of whether this
 * client keeps watching, so the correct recovery is to resume polling the SAME
 * `generationId` (the server dedupes by input fingerprint, so a fresh request
 * would reuse this same live generation anyway).
 */
export class GenerationTimeoutError extends Error {
  readonly generationId: string;
  readonly lastStatus: Generation["status"];
  readonly reason: GenerationTimeoutReason;

  constructor(
    reason: GenerationTimeoutReason,
    generationId: string,
    lastStatus: Generation["status"],
    message: string,
  ) {
    super(message);
    this.name = "GenerationTimeoutError";
    this.generationId = generationId;
    this.lastStatus = lastStatus;
    this.reason = reason;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function pollGenerationUntilTerminal(
  id: string,
  options: PollGenerationOptions = {},
): Promise<Generation> {
  const pollIntervalMs = options.pollIntervalMs ?? DEFAULT_POLL_INTERVAL_MS;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const stallMs = options.stallMs ?? DEFAULT_STALL_MS;

  const startedAt = Date.now();
  let lastStatus: Generation["status"] | null = null;
  let lastChangedAt = Date.now();

  while (true) {
    if (options.signal?.aborted) throw new DOMException("Aborted", "AbortError");

    const generation = await getGeneration(id);
    if (generation.status === "completed") return generation;
    if (generation.status === "failed" || generation.status === "cancelled") {
      throw new Error(generation.errorMessage || `Generation ${generation.status}.`);
    }

    const now = Date.now();
    if (generation.status !== lastStatus) {
      lastStatus = generation.status;
      lastChangedAt = now;
    }

    if (now - lastChangedAt > stallMs) {
      throw new GenerationTimeoutError(
        "stall",
        id,
        generation.status,
        `Generation hasn't progressed past "${generation.status}" for over ${Math.round(stallMs / 1000)}s. ` +
          "The generation worker may be offline, but this run is still pending on the server — " +
          "you can keep checking, and it will be picked up once the worker reconnects.",
      );
    }
    if (now - startedAt > timeoutMs) {
      throw new GenerationTimeoutError(
        "timeout",
        id,
        generation.status,
        "This generation is still running and took longer than expected. It continues in the " +
          "background — keep checking here, or return to the dashboard and the result will " +
          "appear once it finishes.",
      );
    }

    options.onProgress?.(generation);
    await sleep(pollIntervalMs);
  }
}
