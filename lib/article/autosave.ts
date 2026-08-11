/**
 * Debounced autosave controller (Phase 5).
 *
 * Pure, framework-free sequencing so it is unit-testable with fake timers.
 * Responsibilities:
 *   - debounce edits (timer reset on every keystroke),
 *   - serialize saves (never two in flight at once; coalesce),
 *   - optimistic-concurrency: echo the `documentVersion` the cache holds and
 *     only adopt a save's new version when it is the LATEST issued save
 *     (a stale response can never roll the version back),
 *   - `onConflict` on 409 so the caller can refetch/reload,
 *   - expose a stable status stream (idle/dirty/saving/saved/error/conflict).
 */
import type { AutosaveState } from "@/types/articles";

export interface AutosaveDeps<S> {
  debounceMs: number;
  /** Latest known document version (from the query cache). */
  getDocumentVersion: () => number;
  /** Latest draft to persist (called at save time, not at markDirty time). */
  getContent: () => S;
  /** Persist one draft. Must reject with the configured conflict code on 409. */
  save: (input: { documentVersion: number; content: S }) => Promise<{ documentVersion: number }>;
  /** Invoked on every status change (throttled to meaningful transitions). */
  onEvent: (state: AutosaveState) => void;
  /** Called when a 409 conflict is detected — e.g. invalidate + refetch. */
  onConflict: () => Promise<void> | void;
  /**
   * The error code emitted on a stale optimistic-concurrency save. Defaults to
   * the article contract; other resources (e.g. podcast scripts) pass theirs.
   */
  conflictCode?: string;
  /** Injectable clock for tests. */
  now?: () => string;
}

export interface AutosaveController {
  /** Register new edits (resets the debounce timer). */
  markDirty(): void;
  /** Force an immediate save (manual "Save" button) bypassing the debounce. */
  saveNow(): Promise<void>;
  /** Cancel pending timers / in-flight saves. */
  dispose(): void;
  /** Current status for sync reads. */
  getStatus(): AutosaveState;
}

export function createAutosaveController<S>(deps: AutosaveDeps<S>): AutosaveController {
  const conflictCode = deps.conflictCode ?? "ARTICLE_VERSION_CONFLICT";
  let timer: ReturnType<typeof setTimeout> | null = null;
  let dirty = false;
  let inFlight = false;
  let pendingAfterSave = false;
  /** Monotonic id of the latest save the CALLER actually needs the result of. */
  let saveSeq = 0;
  let disposed = false;
  let status: AutosaveState = { kind: "idle" };

  const now = deps.now ?? (() => new Date().toISOString());

  const emit = (next: AutosaveState) => {
    if (next.kind === status.kind && next.kind !== "saved") return;
    status = next;
    if (!disposed) deps.onEvent(status);
  };

  const runSave = async (): Promise<void> => {
    if (inFlight || disposed) return;
    if (!dirty) return;

    inFlight = true;
    pendingAfterSave = false;
    const seq = ++saveSeq;
    const documentVersion = deps.getDocumentVersion();
    const content = deps.getContent();

    emit({ kind: "saving" });

    try {
      await deps.save({ documentVersion, content });
      if (disposed) return;
      // Only the latest save may adopt its version.
      if (seq === saveSeq) {
        emit({ kind: "saved", at: now() });
        dirty = false;
      } else {
        dirty = false; // superseded save — but newer edits may be pending
      }
    } catch (err) {
      if (disposed) return;
      const code = (err as { code?: string })?.code;
      if (code === conflictCode) {
        emit({ kind: "conflict" });
        dirty = false;
        inFlight = false;
        await deps.onConflict();
        return;
      }
      const message = err instanceof Error ? err.message : "Autosave failed";
      emit({ kind: "error", message });
      // Keep dirty so the retry path can re-issue the save.
    } finally {
      inFlight = false;
    }

    // If edits arrived while we were saving, run another save now.
    if (!disposed && (dirty || pendingAfterSave)) {
      dirty = true;
      void runSave();
    }
  };

  const schedule = () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      if (inFlight) {
        pendingAfterSave = true;
      } else {
        void runSave();
      }
    }, deps.debounceMs);
  };

  return {
    markDirty() {
      if (disposed) return;
      dirty = true;
      if (status.kind !== "error") {
        emit({ kind: "dirty" });
      }
      schedule();
    },
    saveNow() {
      if (disposed) return Promise.resolve();
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      if (!dirty) {
        dirty = true;
      }
      return runSave();
    },
    dispose() {
      disposed = true;
      if (timer) clearTimeout(timer);
      timer = null;
    },
    getStatus() {
      return status;
    },
  };
}
