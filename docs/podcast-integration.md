# Podcast Script Module — Frontend Walkthrough

> **Subsequent agents and maintainers reference.** This is a **walkthrough** of
> the Sonara dashboard's Podcast Script feature, written so a developer with no
> prior context can follow every file, function, variable, and flow. It pairs
> with `Server/docs/PODCAST_GENERATION.md` (the backend half) — same feature,
> same names, other side of the HTTP boundary.

---

## Table of Contents

1. [What this module is](#1-what-this-module-is)
2. [Read-this-first: file map](#2-read-this-first-file-map)
3. [The backend contract we integrate against](#3-the-backend-contract)
4. [Data model (canonical document)](#4-data-model)
5. [Types layer (`types/podcast-scripts.ts`)](#5-types-layer)
6. [Service layer (`services/`)](#6-service-layer)
7. [Pure libs (`lib/podcast/`)](#7-pure-libs)
8. [Hooks (`hooks/use-podcast-*.ts`)](#8-hooks)
9. [The orchestrator (`podcast-project.tsx`)](#9-the-orchestrator)
10. [The config form (`podcast-generation-config.tsx`)](#10-the-config-form)
11. [The generation screen (`podcast-generation-state.tsx`)](#11-the-generation-screen)
12. [The editor (`podcast-script-editor.tsx`)](#12-the-editor)
13. [The dialogue node (`podcast-dialogue.tsx`)](#13-the-dialogue-node)
14. [The review panel (`podcast-review.tsx`)](#14-the-review-panel)
15. [The preview (`podcast-preview.tsx`)](#15-the-preview)
16. [Autosave & optimistic concurrency deep-dive](#16-autosave--optimistic-concurrency)
17. [Routing & registry wiring](#17-routing--registry-wiring)
18. [Glossary of identifiers](#18-glossary-of-identifiers)
19. [Implementation choices](#19-implementation-choices)
20. [Verification](#20-verification)

---

## 1. What this module is

The podcast module gives a `podcast`-type Project a full workspace in the
Sonara dashboard: configure hosts/tone/length → watch a two-pass AI pipeline
plan + write the episode → edit the structured script in a Tiptap editor →
review it with a deterministic quality panel → view a screenplay-style preview.

The frontend **mirrors the Article module one-for-one** — same layering
(route → workspace registry → type renderer → state machine), same autosave
controller, same canonical-document-was-the-only-persisted-artifact rule. If you
understand the article editor, you already understand 80% of this.

### The one-sentence architecture

`app/dashboard/projects/[id]/page.tsx` → `ProjectWorkspace` (registry) →
`PodcastProject` (a 4-step state machine) → each step is a focused component
backed by hooks → hooks talk to `services/podcast-scripts.ts` → which talks to
the backend API. Pure conversion/rendering logic lives in `lib/podcast/`.

---

## 2. Read-this-first: file map

All paths relative to `Sonara/`. **New** = created for this module; **edited** =
existing file touched to integrate it.

| File | Added as | Role in one line |
| :--- | :--- | :--- |
| `types/podcast-scripts.ts` | **new** | Every podcast domain type + constants (mirror of the backend). |
| `types/articles.ts` | **edited** | `Generation`/`RequestGenerationPayload` widened to carry podcast calls/plans/scripts. |
| `services/query-factory.ts` | **edited** | Added `queryKeys.podcastScripts.{all, detail(projectId)}`. |
| `services/podcast-scripts.ts` | **new** | Unwraps the `{ success, message, data }` envelope for GET/PATCH/validate/regenerate. |
| `lib/podcast/convert.ts` | **new** | Pure canonical ↔ HTML conversion + word count + duration + `emptyScript`. |
| `lib/podcast/render.ts` | **new** | Pure sanitized preview markup from the canonical script. |
| `lib/article/autosave.ts` | **edited** | `createAutosaveController` gained an optional `conflictCode` dep. |
| `hooks/use-podcast-script.ts` | **new** | Query + mutations for the script row. |
| `hooks/use-podcast-autosave.ts` | **new** | Debounced autosave bound to the podcast endpoint + cache. |
| `hooks/use-podcast-generation.ts` | **new** | Client-driven two-call generation with 2s polling. |
| `components/projects/podcast/podcast-dialogue.tsx` | **new** | Custom Tiptap block node + React node view for a dialogue line. |
| `components/projects/podcast/podcast-script-editor.tsx` | **new** | The Tiptap editor: autosave, conflict reload, toolbar, review sidebar. |
| `components/projects/podcast/podcast-review.tsx` | **new** | Quality report display + Validate / Regenerate actions. |
| `components/projects/podcast/podcast-preview.tsx` | **new** | Read-mode preview of the canonical script. |
| `components/projects/podcast/podcast-generation-config.tsx` | **new** | `react-hook-form` + zod config form (hosts, tone, length, energy, …). |
| `components/projects/podcast/podcast-generation-state.tsx` | **new** | Step list + progress bar while generating. |
| `components/projects/podcast/podcast-project.tsx` | **new** | The orchestrator — owns the `config → generating → editor → preview` machine. |
| `components/projects/project-workspace.tsx` | **edited** | Registered `podcast: PodcastProject` in `PROJECT_RENDERERS`. |
| `app/dashboard/projects/[id]/page.tsx` | **edited** | Removed the podcast → AI Studio redirect. |

---

## 3. The backend contract

The client integrates against **four** podcast endpoints + the shared generation
platform. Every response is wrapped in `{ success, message, data }`.

| Endpoint | Method | Purpose |
| :--- | :--- | :--- |
| `/api/projects/:projectId/podcast-script` | GET | Fetch the current script row (`podcastScript: null` when none). |
| `/api/projects/:projectId/podcast-script` | PATCH | Save the full canonical script (optimistic concurrency via `documentVersion`). |
| `/api/projects/:projectId/podcast-script/validate` | POST | Deterministic quality pass (never AI); persists + returns the report. |
| `/api/projects/:projectId/podcast-script/regenerate` | POST | Re-enqueue a script call reusing stored plan + config; returns `{ generation, reused, podcastScript }`. |
| `/api/generations` | POST | Enqueue the plan or script call (the two-call flow). |
| `/api/generations/:id` | GET | Poll a generation to completion. |

### The two-call generation pipeline (why two calls?)

A podcast episode is produced by **two AI calls**, never one — same as articles
(editorial plan → draft):

```mermaid
sequenceDiagram
    participant UI as PodcastGenerationState
    participant H as usePodcastGeneration
    participant API as Backend /api/generations
    participant W as Worker
    participant DB as podcast_scripts

    UI->>H: start()
    H->>API: POST {type:"podcast", promptVersion:"podcast.plan.v1",<br/>input:{podcastConfig, tweetIds}}
    loop poll 2s
        H->>API: GET /generations/:id
    end
    API-->>H: completed → PodcastScriptPlan
    H->>API: POST {type:"podcast", promptVersion:"podcast.script.v1",<br/>input:{podcastConfig, podcastPlan, tweetIds}}
    loop poll 2s
        H->>API: GET /generations/:id
    end
    W->>DB: completion hook materializes podcast_scripts row
    H->>API: refetch GET /projects/:id/podcast-script
    H-->>UI: onComplete(scriptRow)
```

The plan call produces the **structured blueprint** (segments, key points,
source map) that grounds the script call; the writer never invents structure.
Each stage stays independently regeneratable.

---

## 4. Data model

The **canonical document** is `PodcastScript`. It is the *only* representation
ever persisted. The editor edits an **HTML projection** of it; the preview
renders a **sanitized projection** of it. There is never a second persistent
representation (no Markdown, no raw HTML saved to the server).

```mermaid
classDiagram
    class PodcastScript {
        version "v1"
        promptVersion "podcast.script.v1"
        title
        description
        hosts: PodcastHost[]   (echoed from config)
        segments: PodcastSegment[]
        wordCount (server-computed)
        durationEstimate
    }
    class PodcastHost { id; name; role; personality; speakingStyle }
    class PodcastSegment {
        id
        type (SegmentType)
        order (1-based, server-assigned)
        dialogue: PodcastDialogueLine[]
    }
    class PodcastDialogueLine {
        speakerId (must match a host id)
        text
        sourceIds[]
    }
    class PodcastScriptResource {
        id
        projectId
        generationId (provenance)
        status
        content: PodcastScript
        plan: PodcastScriptPlan (snapshot)
        config: PodcastConfig (snapshot)
        documentVersion (concurrency)
        validationReport
    }
    PodcastScript "1" --> "*" PodcastHost
    PodcastScript "1" --> "*" PodcastSegment
    PodcastSegment "1" --> "*" PodcastDialogueLine
    PodcastScriptResource "1" --> "1" PodcastScript
```

**Golden invariants** (enforced by the backend, mirrored here):

1. `speakerId` on every dialogue line **must** resolve to a configured
   `hosts[].id`. The editor guarantees this *by construction*: the speaker is a
   `<select>` populated only from the hosts roster (§13).
2. `wordCount` + `durationEstimate` are **server-computed**; the client
   recomputes them identically for live display but never trusts the model.
3. `plan` + `config` are **snapshots** taken at completion time; regeneration
   reuses them from the row — never a live AI call.

---

## 5. Types layer

`types/podcast-scripts.ts` mirrors `Server/src/podcast-generation/types.ts` +
`schema.ts` + the `podcast_scripts` row response.

### 5.1 Constants (all `as const`)

| Constant | Value |
| :--- | :--- |
| `PODCAST_SCRIPT_VERSION` | `'v1'` |
| `PODCAST_PLAN_VERSION` | `'v1'` |
| `PODCAST_PLAN_PROMPT_VERSION` | `'podcast.plan.v1'` |
| `PODCAST_SCRIPT_PROMPT_VERSION` | `'podcast.script.v1'` |
| `PODCAST_CONFIG_VERSION` | `'v1'` |
| `PODCAST_MIN_HOSTS` / `PODCAST_MAX_HOSTS` | `1` / `4` |
| `PODCAST_MIN_EPISODE_MINUTES` / `PODCAST_MAX_EPISODE_MINUTES` | `5` / `60` |
| `DEFAULT_EPISODE_LENGTH_MINUTES` | `15` |
| `DEFAULT_SPEAKING_RATE_WPM` | `150` |
| `PODCAST_QUALITY_REPORT_VERSION` | `'v1'` |

### 5.2 Interfaces — a quick tour

- **`PodcastHostConfig`** — one configured host `{ id, name, role, personality, speakingStyle }`. The `id` is the stable speaker reference.
- **`PodcastConfig`** — the effective settings sent as `input.podcastConfig`. `episodeLengthMinutes × speakingRateWpm` later becomes the quality layer's length window.
- **`PodcastScriptPlan`** + friends (`PodcastSegmentPlan`, `PodcastKeyPoint`, `PodcastSourceMapping`, `PodcastPlanOpening`, `PodcastPlanEnding`) — the planning-call output. `PODCAST_SEGMENT_TYPES` lists the seven allowed segment types.
- **`PodcastDialogueLine`** — one host turn `{ speakerId, text, sourceIds }`.
- **`PodcastSegment`** — `{ id, type, order, dialogue }` (`order` 1-based, server-assigned).
- **`PodcastHost`** — the roster echoed on the canonical doc.
- **`PodcastDurationEstimate`** — `{ minutes, wordCount, speakingRateWpm }`.
- **`PodcastScript`** — the canonical document (`title`, `description`, `hosts`, `segments`, `wordCount`, `durationEstimate`).
- **`PodcastScriptResource`** — the row: `{ id, userId, projectId, generationId, status, title, content, plan, config, documentVersion, validationReport, updatedBy, createdAt, updatedAt }`. `content`/`plan`/`config`/`validationReport` are nullable; `documentVersion` is the concurrency counter.
- **Quality types** — `PodcastQualityIssue { id, severity, category, message, location? }`, `PodcastQualityReport`, `PodcastQualityCounts`, `PodcastQualityWordBudget`, `PodcastQualityStatus` (`ready|warning|blocked`), `PodcastReadiness` (`NOT_READY|READY_WITH_WARNINGS|READY`), category/severity union types.

### 5.3 The edited `types/articles.ts`

- `GenerationType` (line 181) now includes `"podcast"`.
- `Generation.result` (line 196) widened to
  `EditorialPlan | ArticleDraft | PodcastScriptPlan | PodcastScript | null`.
- `RequestGenerationPayload.type` (line 205) widened to `"article" | "podcast"`.
- `RequestGenerationPayload.input` gained `podcastConfig?` / `podcastPlan?`.

---

## 6. Service layer

### 6.1 `services/podcast-scripts.ts`

All backend responses arrive as `{ success, message, data }`. The private
`unwrap<T>(raw)` helper returns `data`. Exports:

| Function | Call | Returns |
| :--- | :--- | :--- |
| `getPodcastScript(projectId)` | GET | `PodcastScriptResource \| null` |
| `savePodcastScript(projectId, { documentVersion, content })` | PATCH | `PodcastScriptResource` |
| `validatePodcastScript(projectId)` | POST validate | `{ report, podcastScript }` |
| `regeneratePodcastScript(projectId, brief?)` | POST regenerate | `{ generation, reused, podcastScript }` |

`SavePodcastScriptInput` = `{ documentVersion, content }`;
`RegeneratePodcastScriptResult` = the regenerate payload.

### 6.2 `services/query-factory.ts` (edited)

```ts
podcastScripts: {
  all: () => [...queryKeys.all, "podcast-scripts"] as const,
  detail: (projectId) => [...queryKeys.podcastScripts.all(), "detail", projectId] as const,
},
```

This is the single query-key namespace both the query hook and the autosave
hook use to read/write/invalidate the cache.

---

## 7. Pure libs

### 7.1 `lib/podcast/convert.ts`

Pure (DOM-based) canonical ↔ HTML conversion. Every function:

| Function | Purpose |
| :--- | :--- |
| `normalizeProse(text)` | Collapse whitespace, trim, fix spacing before punctuation. |
| `countWords(text)` | `trim().split(/\s+/).length`; `0` when empty. |
| `estimatePodcastDuration(wordCount, wpm = 150)` | `minutes = max(1, round(words/wpm))`. |
| `escapeHtml(text)` | `& < > "` → entities (used when building HTML strings). |
| `headingToSegmentId(heading, index)` | Slugify a heading to a stable-ish segment id; falls back to `segment-{index+1}`. |
| `segmentTypeLabel(type)` | Machine type → human label (`cold_open` → "Cold Open", …). |
| `scriptToHtml(script)` | Canonical → editor HTML projection (see mapping below). |
| `htmlToScript(html, previous?)` | Editor HTML → canonical script. |
| `normalizeDialogueLine(line)` | Trim speaker + drop empty `sourceIds`; `null` when text empties. |
| `emptyScript(config?, title = "Untitled episode")` | Blank canonical script (one intro segment, one empty line from host 1). |

**The HTML projection mapping:**

| Canonical field | HTML |
| :--- | :--- |
| `script.title` | `<h1>` |
| `script.description` | `<p class="description">` |
| segment | `<h2 data-segment-type="…">` (human label text) |
| dialogue line | `<p data-type="podcast-dialogue" data-speaker-id="…" data-source-ids="…">` |

`htmlToScript(html, previous)` is the reverse. `previous` supplies the fields
that have **no** HTML projection — `version`, `promptVersion`, `hosts`,
`durationEstimate.speakingRateWpm` — so edits never corrupt them. It then
recomputes `wordCount` and `durationEstimate` with the same algorithm as the
backend normalizer.

```mermaid
flowchart LR
    subgraph Canonical
        A[PodcastScript]
    end
    subgraph Editor
        B[Tiptap editor]
    end
    A -- "scriptToHtml(draft)" --> B
    B -- "htmlToScript(html, previous)" --> A
    A -- "renderPodcastPreview(script)" --> P[Preview]
    A -- "savePodcastScript" --> S[Backend PATCH]
    S -- "returns normalized row" --> A
```

### 7.2 `lib/podcast/render.ts`

`renderPodcastPreview(script): PodcastPreviewHtml` builds the **sanitized**
preview markup structurally — everything is passed through a local
`escapeHtml` (which also escapes `'`), so scripts/event handlers/unknown tags
can never reach the DOM. It returns `{ html, wordCount, durationMinutes, sourceCount }`.
Layout: title → description → host roster strip → per-segment screenplay blocks
(speaker name + text + a `[ n sources ]` badge) — the same canonical script the
editor edits, never raw HTML.

### 7.3 `lib/article/autosave.ts` (edited — the shared controller)

`createAutosaveController<S>(deps)` is a **pure, framework-free, debounced,
single-flight** save sequencer with a status stream
(`idle/dirty/saving/saved/error/conflict`). Its deps:

| Dep | Purpose |
| :--- | :--- |
| `debounceMs` | Debounce window (reset on every keystroke). |
| `getDocumentVersion` | Latest known version (from the cache) — read at save time. |
| `getContent` | Latest draft — read at save time, not at `markDirty` time. |
| `save({ documentVersion, content })` | One persist call; **must reject with the conflict code on 409**. |
| `onEvent(state)` | Status-change callback (throttled). |
| `onConflict()` | Called on a detected 409. |
| `conflictCode?` | **The edit for this module.** Defaults to `ARTICLE_VERSION_CONFLICT`; podcast passes `PODCAST_SCRIPT_VERSION_CONFLICT`. |
| `now?` | Injectable clock for tests. |

Internals worth knowing: `saveSeq` is a monotonic id so **only the latest save
may adopt its version** (a stale response can never roll `documentVersion`
back); `inFlight` + `pendingAfterSave` coalesce edits that arrive mid-save;
a non-conflict error keeps `dirty` so the next edit retries.

---

## 8. Hooks

### 8.1 `hooks/use-podcast-script.ts`

| Export | What it does |
| :--- | :--- |
| `usePodcastScript(projectId?)` | `useQuery` on `queryKeys.podcastScripts.detail(projectId)`. `enabled: Boolean(projectId)`; **`placeholderData: (previous) => previous`** keeps the editor mounted across refetches (no flicker on cache writes). |
| `useSavePodcastScript()` | Raw PATCH mutation. **Does NOT touch the cache** — the autosave hook owns the cache. |
| `useValidatePodcastScript(projectId?)` | POST validate; on success `setQueryData` the returned row. |
| `useRegeneratePodcastScript()` | POST regenerate; returns `{ generation, reused, podcastScript }`. |

### 8.2 `hooks/use-podcast-autosave.ts`

`usePodcastAutosave({ projectId, script, getContent, debounceMs = 1500, onConflict })`
returns `{ state, markDirty, saveNow }`.

- `scriptRef` / `getContentRef` / `onConflictRef` keep the latest values readable
  by the (stable) controller without recreating it.
- `useEffect` creates `createAutosaveController<PodcastScript>` **once per
  project/debounce/queryClient** and disposes on unmount.
- `save` adopts the returned row:
  ```ts
  save: async ({ documentVersion, content }) => {
    const saved = await savePodcastScript(projectId, { documentVersion, content });
    queryClient.setQueryData(queryKeys.podcastScripts.detail(projectId), saved);
    return { documentVersion: saved.documentVersion };
  }
  ```
  This is the cache-ownership rule: only the autosave hook writes the row back,
  so the next save always echoes the fresh version.
- `onConflict` invalidates the script query (refetch) then calls the caller's
  `onConflict`.
- `conflictCode: "PODCAST_SCRIPT_VERSION_CONFLICT"` parameterizes the shared
  controller (§16).

### 8.3 `hooks/use-podcast-generation.ts`

Phases: `idle | planning | planning-done | scripting | done | failed`.
Returns `{ progress: { phase, progress, error? }, script, start, reset }`.

`start()` flow (with `abortRef` — an `AbortController` aborted on re-`start`,
`reset`, and unmount):

1. Set `planning, 0.05`.
2. `requestGeneration({ type: "podcast", projectId, collectionId, promptVersion:
   PODCAST_PLAN_PROMPT_VERSION, input: { podcastConfig: config, tweetIds,
   brief } })`.
3. `pollGeneration(planReq.generation.id, p => setProgress({ phase: "planning",
   progress: 0.05 + p * 0.35 }), signal)` — `pollGeneration` loops every 2s,
   returns `generation.result` on `completed`, throws on `failed`/`cancelled`,
   reports `0.6` while `processing` / `0.2` while `queued`. So planning progress
   spans `0.05 → 0.4`.
4. Set `planning-done, 0.45`.
5. `requestGeneration` for `PODCAST_SCRIPT_PROMPT_VERSION` with `input: {
   podcastConfig, podcastPlan: plan ?? undefined, tweetIds, brief }`.
6. `pollGeneration` reporting `0.5 + p * 0.4` → scripting spans `0.5 → 0.9`.
7. Set `scripting, 0.95`; `invalidateQueries` + `fetchQuery` the script row (the
   worker hook just materialized it); `setScript(row)`; set `done, 1`.
8. Catch: `AbortError` → silent return; otherwise `failed` with the message.

---

## 9. The orchestrator

`components/projects/podcast/podcast-project.tsx`

Local state:

| Variable | Meaning |
| :--- | :--- |
| `step` | `PodcastStep = "config" \| "generating" \| "editor" \| "preview"`. |
| `config` | The `PodcastConfig` used for generation (passed down + prefilled later). |
| `script` | The canonical `PodcastScript` driving the preview. |
| `currentScript` | The `PodcastScriptResource` row passed to the editor. |
| `focusMode` | Editor focus-mode toggle (lifted so it survives step changes). |

Data: `useCollectionDetail(project.collectionId)` → `collection` + `tweets`;
`usePodcastScript(project.id)` → `scriptRow`.

Key behaviors:

- A `useEffect` keeps `currentScript` in sync with `scriptRow` (autosave writes
  back; conflicts refetch).
- A one-shot `bootstrappedRef` effect: on first load, if `scriptRow?.content`
  exists, jump straight to the **editor** with the stored config/script.
- `handleGenerate(nextConfig)` → set config + `generating`.
- `handleGenerationComplete(generated)` → set `currentScript`/`script` + `editor`.
- `emptyScriptFor(project)` is a last-resort fallback for the preview when no
  script exists (a canonical row must exist to reach the editor normally).

The step state machine:

```mermaid
stateDiagram-v2
    [*] --> config
    config --> generating: handleGenerate(config)
    generating --> editor: handleGenerationComplete(row)
    editor --> preview: onPreviewToggle()
    preview --> editor: onBackToEditor()
    [*] --> editor: bootstrapped (script already exists)
```

---

## 10. The config form

`podcast-generation-config.tsx`

- `hostSchema` + `configSchema` (zod) enforce the same bounds as the backend
  `podcastConfigSchema`: hosts 1–4, `episodeLengthMinutes` 5–60,
  `energy` 0–100, `speakingRateWpm` 50–400.
- `DEFAULT_HOSTS` mirrors the backend `DEFAULT_PODCAST_HOSTS` (Alex Morgan /
  Priya Nair).
- `useForm<z.infer<typeof configSchema>>` with `zodResolver`; `defaultValues`
  come from `initialConfig` when present (re-opening after a run pre-fills the
  form), else the defaults.
- `useFieldArray({ control, name: "hosts" })` → `fields`, `append`, `remove`.
  `append` mints a fresh id (`host-${Date.now()}`); `remove` is disabled below 1
  host. The counter shows `fields.length / PODCAST_MAX_HOSTS`.
- Live estimate: `episodeLength * wpm` words shown next to the length slider.
- `onSubmit` emits the full validated `PodcastConfig` via `onGenerate`.

```mermaid
flowchart LR
    F[Config form<br/>hosts, tone, audience, length, energy, wpm, styles]
    F -- "zod resolver" --> V{valid?}
    V -- no --> F
    V -- yes --> C[PodcastConfig<br/>version 'v1' + speakingRateWpm]
    C --> O[PodcastProject.handleGenerate]
    O --> S[PodcastGenerationState]
```

---

## 11. The generation screen

`podcast-generation-state.tsx`

- `INITIAL_STEPS` — the four-step story: "Reading collection", "Identifying
  themes", "Structuring episode segments", "Writing host dialogue".
- `runningIndexFor(phase)` maps phase → running step index: `planning → 0`,
  `planning-done → 2`, `scripting → 3`, else `-1`.
- `stepsForPhase(phase)` derives each step's `status` (`done`/`running`/`idle`)
  from the running index (and all-`done` on `done`).
- On mount (`startedRef`) it calls `start()` once; `completedRef` guarantees
  `onComplete(script)` fires exactly once when `progress.phase === "done"`.
- The bar renders `Math.round(progress.progress * 100)%`; a failed run shows the
  error + a "Try Again" button that calls `start()` again.

---

## 12. The editor

`podcast-script-editor.tsx`

- `canonicalScript = useMemo(() => script.content ?? emptyScript(script.config ?? undefined, script.title ?? project.name), …)` — the canonical document is the source of truth; Tiptap edits its HTML projection.
- `latestScriptRef` always holds the most recent canonical script (updated in `onUpdate`) so autosave's `getContent` reads the latest without re-rendering.
- `usePodcastAutosave({ projectId, script, getContent: () => latestScriptRef.current })` → `{ state: autosaveState, markDirty, saveNow }`.
- `hosts` — mapped to `PodcastHostConfig[]` for the dialogue extension.
- `useEditor` — extensions: `StarterKit`, `Underline`, `Placeholder`, and
  `PodcastDialogueExtension.configure({ hosts })`. `onUpdate` converts back with
  `htmlToScript(editor.getHTML(), latestScriptRef.current)`, updates the ref +
  parent (`onScriptChange`), then `markDirty()`.
- **Conflict reload** — a `conflictVersionRef` gate: only reload editor content
  from the fresh row when a 409 happened *and* `script.documentVersion` has
  advanced (so we never clobber an unrelated refetch):
  ```ts
  if (autosaveState.kind !== "conflict") { conflictVersionRef.current = null; return; }
  if (conflictVersionRef.current === null) { conflictVersionRef.current = script.documentVersion; return; }
  if (script.documentVersion === conflictVersionRef.current) return;
  editor.commands.setContent(scriptToHtml(script.content));
  ```
- `saveStatus` maps `autosaveState.kind` → label/icon (`Saving…`,
  `Unsaved changes`, `Save failed — …`, `Conflict — reloaded`, `Saved at …`).
- `stats` recomputes word/min/source counts from `latestScriptRef.current`.
- `addDialogueLine` runs `editor.chain().focus().setPodcastDialogue({ speakerId: defaultSpeaker }).run()` with the first host as default.
- Layout: header (save status, Save / Focus / Preview buttons) → sticky toolbar
  (undo/redo, bold/italic/underline, "New Line") → scrollable editor canvas with
  a metadata line (Hosts · Lines · min · Sources) → the right-hand
  `PodcastReviewPanel` (hidden in focus mode).

---

## 13. The dialogue node

`podcast-dialogue.tsx`

Dialogue lines are **not** styled paragraphs — they are a custom Tiptap block
node with attributes:

```ts
Node.create<PodcastDialogueOptions>({
  name: "podcastDialogue",
  group: "block",
  content: "text*",
  defining: true,
  addOptions: () => ({ hosts: [], HTMLAttributes: {} }),
  addAttributes: () => ({
    speakerId: { default: "", parseHTML: el => el.getAttribute("data-speaker-id") ?? "", renderHTML: a => ({ "data-speaker-id": a.speakerId || "" }) },
    sourceIds: { default: [], parseHTML: split(",").trim().filter(Boolean), renderHTML: join(",") },
  }),
  parseHTML: () => [{ tag: 'p[data-type="podcast-dialogue"]' }],
  renderHTML: ({ HTMLAttributes }) => ["p", mergeAttributes({ "data-type": "podcast-dialogue" }, HTMLAttributes), 0],
  addCommands: () => ({ setPodcastDialogue: (attributes) => ({ commands }) =>
      commands.insertContent({ type: this.name, attrs: { speakerId: attributes?.speakerId ?? "", sourceIds: [] } }) }),
  addNodeView() {
    const hosts = this.options.hosts;
    return ReactNodeViewRenderer((props) => <PodcastDialogueNodeView {...props} hosts={hosts} />);
  },
})
```

`PodcastDialogueNodeView` renders each line as:

```text
[ ● Speaker▾ ]  ← non-editable <select> (only configured hosts)
[ speech text ] ← editable inline content (NodeViewContent)
```

Why a custom node?

- **Lossless round-trip.** Speaker identity lives on a node *attribute*, not in
  the text — `htmlToScript` can never mis-parse a speaker.
- **Validation by construction.** The `<select>` only lists configured hosts, so
  a line can never reference an unknown speaker (the backend's `UNKNOWN_SPEAKER`
  quality check stays clean by design).
- **Node-view closure.** `addNodeView()` closes over `this.options.hosts` and
  passes them as props — the correct Tiptap way to reach extension options from
  a node view (reading `node.type.options` is not available on `NodeType`).
- The `declare module "@tiptap/core"` block augments the `Commands` interface so
  `setPodcastDialogue` type-checks everywhere.

---

## 14. The review panel

`podcast-review.tsx`

Mirrors the backend `PodcastValidationService` — **never calls AI**; it surfaces
the stored `validationReport` and triggers the two maintenance endpoints.

- `report = script.validationReport` (nullable).
- `CATEGORY_LABELS` maps the five categories to display names; `issueVariant`
  maps severity → Tailwind classes.
- `handleValidate` → `useValidatePodcastScript(projectId).mutateAsync()` then
  `onValidated()` (which the editor wires to `markDirty` so the next save
  persists alongside the fresh report).
- `handleRegenerate` → `useRegeneratePodcastScript().mutateAsync({ projectId })`:
  - `result.reused` **short-circuits** the poll — the row is already current;
    just invalidate the query.
  - Otherwise `waitForGeneration(result.generation.id, signal, …)` polls
    `GET /generations/:id` every 2s until `completed` (throws on
    `failed`/`cancelled`), then invalidates + refetches. An `AbortController` is
    created per call and aborted in `finally`.
- Rendering: a readiness summary card (status → color + `error/warning` counts
  + words + minutes + validated time), issues grouped by category (id badge +
  `location` + message), a green "No issues found" state, and the two action
  buttons with in-flight spinners + an inline error.

```mermaid
sequenceDiagram
    participant R as PodcastReviewPanel
    participant API as Backend
    participant W as Worker
    participant Q as Query Cache

    R->>API: POST .../regenerate {brief?}
    API-->>R: 201 {generation, reused, podcastScript}
    alt reused (identical live/completed run)
        R->>Q: invalidate podcastScripts.detail
    else new run
        loop poll 2s
            R->>API: GET /generations/:id
        end
        W->>DB: completion hook overwrites row (documentVersion+1)
        R->>Q: invalidate + refetch
    end
```

---

## 15. The preview

`podcast-preview.tsx`

- `preview = useMemo(() => renderPodcastPreview(script), [script])` → destructured
  `wordCount`, `durationMinutes`, `sourceCount`.
- Header: back-to-editor, stat pill (`~{minutes} min · {wordCount} Words ·
  {sourceCount} Sources`), Export/Publish buttons (placeholder UI).
- Body: title/description, host roster chips, then the sanitized `preview.html`
  injected via `dangerouslySetInnerHTML` — **safe because `renderPodcastPreview`
  escapes everything it emits** and the injected markup contains no
  scripts/attributes/event handlers.
- A "Cited Sources" footer dedupes `sourceIds` across the script (first
  occurrence, numbered).

---

## 16. Autosave & optimistic concurrency deep-dive

Both autosave and the manual "Save" button flow through
`usePodcastAutosave` → the shared `createAutosaveController` → PATCH.

### 16.1 The one change that made reuse possible

The controller originally hard-coded the article conflict code. We added an
optional `conflictCode` dep (default `ARTICLE_VERSION_CONFLICT`); the podcast
hook passes `PODCAST_SCRIPT_VERSION_CONFLICT`. One controller, two resources.

### 16.2 Conflict lifecycle

```mermaid
sequenceDiagram
    participant E as Editor
    participant C as AutosaveController
    participant API as Backend PATCH
    participant Q as Query Cache

    E->>C: markDirty() (debounce 1.5s)
    C->>API: PATCH {documentVersion: 3, content}
    API-->>C: 409 PODCAST_SCRIPT_VERSION_CONFLICT
    C-->>E: state = conflict
    C->>Q: invalidateQueries(podcastScripts.detail)
    Q-->>E: refetch → newer documentVersion
    E->>E: reload editor content from fresh row (conflictVersionRef gate)
```

The editor only reloads after the version actually advances, so an unrelated
refetch can never clobber the user's in-progress work.

### 16.3 Why only the autosave hook writes the cache

`useSavePodcastScript` intentionally leaves the cache alone; the autosave
controller adopts the returned row (fresh `documentVersion`) via
`setQueryData`. That guarantees the next save echoes a non-stale version —
otherwise a repeated stale 409 loop would be possible.

---

## 17. Routing & registry wiring

### Before

`app/dashboard/projects/[id]/page.tsx` **redirected** podcast projects to
`/dashboard/studio` (a placeholder) — podcast had no workspace.

### After

The redirect was removed; podcast projects fall through to `ProjectWorkspace`,
which resolves `PodcastProject` from the registry.

```tsx
// components/projects/project-workspace.tsx
const PROJECT_RENDERERS: Record<string, React.ComponentType<{ project: Project }>> = {
  article: ArticleProject,
  twitter_thread: ThreadProject,
  newsletter: NewsletterProject,
  research_brief: CustomProject,
  custom: CustomProject,
  podcast: PodcastProject,   // ← added
};
```

Adding a new project type requires exactly **two** touch points: register the
renderer here, and (optionally) remove any type-specific redirect in the route.

```mermaid
flowchart LR
    R["GET /dashboard/projects/:id"] --> P{useProject}
    P -- loading --> S[Skeleton]
    P -- error --> Err[Error state]
    P -- 404 --> N[Not found state]
    P -- ok --> W[ProjectWorkspace]
    W -- project.type = podcast --> PP[PodcastProject]
    W -- project.type = article --> AP[ArticleProject]
```

The route cleanup also dropped pre-existing unused imports/labels (`Badge`,
`Card`, `ProjectStatus` maps, `formatRelative`, etc.).

---

## 18. Glossary of identifiers

| Identifier | Meaning |
| :--- | :--- |
| `PodcastStep` | `config \| generating \| editor \| preview` — the orchestrator state machine. |
| `PodcastConfig` / `PodcastHostConfig` | Settings + one host (sent as `input.podcastConfig`). |
| `PodcastScriptPlan` | Planning-call blueprint (snapshot on the row). |
| `PodcastScript` | The canonical document (the persisted `content`). |
| `PodcastScriptResource` | The row returned by GET/PATCH (incl. `documentVersion`, `validationReport`). |
| `documentVersion` | Concurrency counter echoed on every save. |
| `PodcastQualityReport` | Deterministic review surfaced by the sidebar. |
| `PODCAST_SCRIPT_VERSION_CONFLICT` | The 409 code `usePodcastAutosave` listens for. |
| `queryKeys.podcastScripts.detail(projectId)` | The cache key the query/autosave/review all share. |
| `latestScriptRef` | Editor-side latest canonical script (read by autosave `getContent`). |
| `conflictVersionRef` | Editor-side gate: only reload content once the version advances. |
| `PodcastGenerationPhase` | `idle \| planning \| planning-done \| scripting \| done \| failed`. |
| `runningIndexFor` / `stepsForPhase` | Map phase → which progress step is `running`. |
| `bootstrappedRef` / `startedRef` / `completedRef` | One-shot refs preventing double boots/starts/completions. |

---

## 19. Implementation choices

| Choice | Alternative considered | Why this one |
| :--- | :--- | :--- |
| **Two AI calls (plan → script)** | One combined call | Mirrors the article pipeline; each stage independently regeneratable; writer grounded on a validated structure + source map. |
| **Server-computed `wordCount`/`duration`** | Trusting the model | The model can report misleading numbers; both sides recompute deterministically. |
| **`speakerId` as a node attribute, not text** | Speaker as free text in the paragraph | Keeps the canonical model relational (matches host ids), enables the quality `UNKNOWN_SPEAKER` check and the per-line `<select>`. |
| **Custom Tiptap node + React node view** | Plain `<p>` + CSS pseudo-elements | Plain paragraphs can't carry/round-trip the speaker attribute reliably. |
| **Reusing `lib/article/autosave.ts`** | Copying it into `lib/podcast` | DRY — one controller, one conflict semantics; a single `conflictCode` option parameterizes the difference. |
| **Shared `emptyScript` on the client** | Only server-side creation | Sane fallback for editor/preview when a row is missing, without a backend "create" endpoint. |
| **Client-side generation orchestration** | A single backend "generate" endpoint | Consistent with the article pattern + generation platform design; polling via `GET /generations/:id`. |
| **Server-side regeneration only** | Client builds a fresh generation call | Regeneration must reuse the **stored** plan/config/provenance; server-side guarantees correctness + versioning. |
| **Cache ownership by the autosave hook** | Raw mutations touching the cache | Only the hook adopts the returned row, so the next save echoes the fresh `documentVersion` (no stale-409 loop). |
| **`placeholderData: (prev) => prev`** | No placeholder | Keeps the editor mounted across refetches — avoids flicker on every autosave cache write. |

### TypeScript strictness

- No `any` in the new module.
- All payload types derive from the backend contracts; the zod config schema
  enforces the same bounds as `podcastConfigSchema` (5–60 min, 50–400 wpm,
  1–4 hosts).

---

## 20. Verification

```bash
# From Sonara/
npm run typecheck   # podcast module clean (pre-existing errors elsewhere are untouched)
npm run lint        # podcast module clean
npx next build      # compiles; build blocked only by pre-existing lint errors in other files
```

Backend (`Server/`) verification for the contract this module integrates
against:

```bash
npm run lint
npm test            # includes podcast-generation / podcast-quality / podcast-scripts suites
```
