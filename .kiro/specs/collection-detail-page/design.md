# Design Document: Collection Detail Page

## Overview

The Collection Detail Page replaces the existing scaffold at `app/dashboard/collections/[id]/page.tsx` with a premium, editorial reading and management surface for a single Sonara Collection. The page communicates what a collection is about, how much knowledge it contains, which projects use it, and how to explore or act on the content inside it.

Design ethos: opening a research notebook — calm, intentional, handcrafted. Every component uses the existing Sonara design system exclusively: shadcn/ui primitives, semantic Tailwind tokens, `WorkspaceStore` for optimistic state.

Architecture context:

```
Tweet Library → Collections → Projects → Outputs
```

This page sits at the Collection layer. It does not edit Projects.

---

## Architecture

### Page Route

```
app/dashboard/collections/[id]/page.tsx
```

The page is a `"use client"` component that reads `params.id` via `useParams()` and drives all data from `useWorkspaceStore()`.

### High-level Data Flow

```
WorkspaceStore (context)
  ├── collections: CollectionItem[]   → find by id → current collection
  ├── tweets: TweetItem[]             → filter by collectionId → collection tweets
  └── actions: toggleFavorite, toggleArchive, moveTweetToCollection,
               bulkAddToCollection, bulkApplyTags, bulkArchiveTweets,
               bulkDeleteTweets, updateCollection

Local component state (useState)
  ├── searchQuery: string
  ├── sortOrder: SortOrder
  ├── activeTagFilters: string[]
  ├── selectedTweetIds: string[]
  ├── viewMode: "list" | "grid"
  └── isRenameOpen: boolean
```

Derived state (useMemo):
- `collectionTweets` — tweets filtered to `collectionId === id`
- `filteredTweets` — apply search + tag filter + sort on `collectionTweets`
- `uniqueTags` — unique tag strings across `collectionTweets`
- `uniqueAuthors` — unique `{ name, handle, avatarUrl }` objects from `collectionTweets`
- `popularTags` — tags sorted by frequency across `collectionTweets`

No new server fetching hooks are introduced. The page reads exclusively from the hydrated WorkspaceStore (localStorage cache → server reconciliation already handled by the store).

### Routing

| Action | Destination |
|---|---|
| Breadcrumb "Collections" | `/dashboard/collections` |
| "Create Project" CTA | `/dashboard/projects/new?collectionId={id}` |
| Project_Card "Continue" | `/dashboard/projects/{projectId}` |
| Back button | `router.back()` or `/dashboard/collections` |

---

## Component Tree

```
app/dashboard/collections/[id]/page.tsx (CollectionDetailPage)
└── PageContainer
    ├── CollectionHeader          (breadcrumb + primary/secondary actions)
    ├── main content area
    │   ├── CollectionHero        (cover treatment + title + description)
    │   │   └── CollectionMetadata  (chip row)
    │   ├── CollectionProjects    (connected projects section)
    │   │   └── ProjectCard[]     (individual project cards)
    │   └── CollectionItems       (tweet list/grid with controls)
    │       ├── CollectionSearch  (search input)
    │       ├── CollectionItemFilters  (sort + tag filter chips)
    │       ├── TweetRow[]        (list view)  OR  TweetCard[]  (grid view)
    │       │   └── TweetHoverMenu  (inline hover action tray)
    │       └── BulkCommandBar    (fixed bottom, from library)
    └── CollectionSidebar         (sticky right panel, placeholder shell)
```

### Two-column layout (lg+)

```
┌─────────────────────────────────────────────┬──────────────────┐
│  CollectionHeader (full width)              │                  │
├─────────────────────────────────────────────┤                  │
│  CollectionHero                             │ CollectionSidebar│
│  CollectionMetadata chips                   │  (sticky)        │
│  CollectionProjects                         │                  │
│  CollectionItems                            │                  │
│    search + filters                         │                  │
│    TweetRow / TweetCard list                │                  │
└─────────────────────────────────────────────┴──────────────────┘
```

Single column on `< lg`. Sidebar collapses to hidden on mobile.

---

## Components and Interfaces

### `CollectionHeader`

**File:** `components/dashboard/collections/collection-header.tsx`

```tsx
interface CollectionHeaderProps {
  collection: CollectionItem;
  onRename: () => void;
  onArchive: () => void;
}
```

Renders:
- Breadcrumb: `Collections` (link) `›` `{collection.name}`
- Primary CTA: `<Button>` "Create Project" → navigates to `/dashboard/projects/new?collectionId={id}`
- Secondary actions: Rename (ghost), Share (ghost), Export (ghost), Archive (ghost/outline)
- More Actions `DropdownMenu`: Duplicate, Delete
- On mobile (`< sm`): secondary actions collapse into a `DropdownMenu` overflow

Uses `useRouter` for navigation. Rename opens a `Dialog` (see rename dialog below). Archive calls `updateCollection(id, { status: "archived" })` optimistically via WorkspaceStore.

### `CollectionHero`

**File:** `components/dashboard/collections/collection-hero.tsx`

```tsx
interface CollectionHeroProps {
  collection: CollectionItem;
  tweetCount: number;
  uniqueTagCount: number;
}
```

Renders:
- Background treatment via `CollectionCover` (existing) — positioned absolutely as a decorative band
- Collection title: `<h1>` with `text-3xl font-extrabold tracking-tight`
- Collection description: `<p>` with `text-sm text-muted-foreground leading-relaxed`
- `<CollectionMetadata>` chip row

### `CollectionMetadata`

**File:** `components/dashboard/collections/collection-metadata.tsx`

```tsx
interface CollectionMetadataProps {
  tweetCount: number;
  uniqueTagCount: number;
  updatedAtTime: string;  // ISO date string
  createdAt: string;      // ISO date string
}
```

Renders four `<Badge variant="outline">` chips:
1. `{tweetCount} {tweetCount === 1 ? "Tweet" : "Tweets"}` with `Layers` icon
2. `{uniqueTagCount} Tags` with `Tag` icon
3. `Updated {formatRelativeTime(updatedAtTime)}` with `Clock` icon
4. `Created {formatDate(createdAt)}` with `Calendar` icon

Helper functions (pure, co-located in file):
- `formatRelativeTime(iso: string): string` — returns e.g. "2h ago", "3 days ago"
- `formatDate(iso: string): string` — returns e.g. "Oct 12"

### `CollectionProjects`

**File:** `components/dashboard/collections/collection-projects.tsx`

```tsx
interface CollectionProjectsProps {
  collectionId: string;
  projects: CollectionProjectItem[];
}
```

`CollectionProjectItem` extends the existing `ProjectItem` type with an optional `collectionId` field. For the initial implementation projects are sourced from `mockProjectItems` filtered by `collectionId`. The section renders:
- Section heading `<h2>` "Projects"
- Horizontal scroll or 2-column grid of `<ProjectCard>` components
- Empty state when `projects.length === 0`

### `ProjectCard`

**File:** `components/dashboard/collections/project-card.tsx`

```tsx
interface ProjectCardProps {
  project: CollectionProjectItem;
}
```

Displays: project type/title, `CollectionStatus`-style status badge, last-edited timestamp, output type label, and a "Continue" `<Button>` that navigates to `/dashboard/projects/{project.id}`.

Uses `Card` primitive. No heavy shadows. Minimal border at `border-border/15`.

### `CollectionItems`

**File:** `components/dashboard/collections/collection-items.tsx`

```tsx
interface CollectionItemsProps {
  tweets: TweetItem[];           // pre-filtered to this collection
  collectionId: string;
}
```

Owns local state: `searchQuery`, `sortOrder`, `activeTagFilters`, `selectedIds`, `viewMode`.

Exposes the following derived data to child renders:
- `filteredTweets` — computed via `useMemo` from `tweets + searchQuery + sortOrder + activeTagFilters`
- `allTags` — unique tags across all `tweets`

Renders:
- `<CollectionSearch>` + `<CollectionItemFilters>` in a control row
- List of `<TweetRow>` or `<TweetCard>` based on `viewMode`
- `<BulkCommandBar selectedIds={selectedIds} clearSelection={clearSelection} />` (reuses existing component from `components/dashboard/library/bulk-command-bar.tsx`)

### `CollectionSearch`

**File:** `components/dashboard/collections/collection-search.tsx`

```tsx
interface CollectionSearchProps {
  value: string;
  onChange: (value: string) => void;
}
```

Thin wrapper around the `<Input>` primitive with a `Search` icon and clear button. Matches the pattern used in `app/dashboard/collections/page.tsx`.

### `CollectionItemFilters`

**File:** `components/dashboard/collections/collection-item-filters.tsx`  
(New file — distinct from the existing `collection-filters.tsx` which handles the list page)

```tsx
type SortOrder = "recent" | "oldest" | "most-liked" | "most-retweeted";

interface CollectionItemFiltersProps {
  sortOrder: SortOrder;
  onSortChange: (sort: SortOrder) => void;
  activeTags: string[];
  allTags: string[];
  onTagToggle: (tag: string) => void;
  onClearFilters: () => void;
}
```

Renders:
- Sort `DropdownMenu` with four options
- Tag filter chips: scrollable horizontal row of `<Badge>` buttons, active tags highlighted with `bg-primary/10 text-primary border-primary/25`
- "Clear" button when any filter is active

### `TweetRow`

**File:** `components/dashboard/collections/tweet-row.tsx`

```tsx
interface TweetRowProps {
  tweet: TweetItem;
  isSelected: boolean;
  onSelectToggle: () => void;
}
```

Compact single-row layout (similar to `TweetListItem` from the library) adapted for collection context. Renders author avatar, name/handle, truncated content, tags, and integrates `TweetHoverMenu` on hover. Includes a `<Checkbox>` for multi-select.

### `TweetHoverMenu`

**File:** `components/dashboard/collections/tweet-hover-menu.tsx`

```tsx
interface TweetHoverMenuProps {
  tweet: TweetItem;
}
```

Floating glass action console (same visual pattern as `TweetCard`'s hover actions). Renders five actions:

1. View Original — `<a href={tweetUrl} target="_blank">` with `ExternalLink` icon
2. Favorite — calls `toggleFavorite(tweet.id)`
3. Archive — calls `toggleArchive(tweet.id)`
4. Manage Tags — opens `<TagPickerContent>` popover
5. Remove from Collection — calls `moveTweetToCollection(tweet.id, null)`

Each action button has `aria-label` and is reachable via Tab.

### `CollectionSidebar`

**File:** `components/dashboard/collections/collection-sidebar.tsx`

```tsx
interface CollectionSidebarProps {
  collection: CollectionItem;
  tweets: TweetItem[];
}
```

Minimal placeholder shell. Renders the sidebar container div with correct sticky positioning (`sticky top-6`) and `hidden lg:block` responsive behavior. Interior sections (summary stats, contributors, popular tags, recent activity) are stubbed with skeleton-like placeholders so the layout is correct and the shell is filled in later.

---

## Data Models

### Existing Types (unchanged)

```ts
// lib/mock-dashboard-data.ts — unchanged
interface TweetItem { ... }   // id, name, handle, content, collectionId, tags, isFavorite, isArchived, likesCount, retweetsCount, capturedAt, ...
interface CollectionItem { ... }  // id, name, description, coverType, coverValue, tweetsCount, status, tags, authors, createdAt, updatedAtTime, ...
```

### New Type: `CollectionProjectItem`

Extends the existing `ProjectItem` (defined in `lib/mock-dashboard-data.ts`) with a `collectionId` field:

```ts
interface CollectionProjectItem extends ProjectItem {
  collectionId: string | null;
  outputType: "Podcast" | "Article" | "Newsletter" | "Thread" | "Research Brief";
  lastEditedAt: string; // ISO date string
}
```

Mock data is extended by adding a `collectionId` to `mockProjectItems` entries. No schema changes to any API are required for the mock-data phase.

### Local State Types

```ts
type SortOrder = "recent" | "oldest" | "most-liked" | "most-retweeted";
type ViewMode = "list" | "grid";

interface CollectionItemsState {
  searchQuery: string;
  sortOrder: SortOrder;
  activeTagFilters: string[];
  selectedIds: string[];
  viewMode: ViewMode;
}
```

### Filtering and Sorting Logic (pure functions)

```ts
// Filter tweets by collection
function filterByCollection(tweets: TweetItem[], collectionId: string): TweetItem[]

// Search filter (case-insensitive, matches content | name | handle)
function applySearch(tweets: TweetItem[], query: string): TweetItem[]

// Tag filter (tweet must include at least one active tag)
function applyTagFilter(tweets: TweetItem[], activeTags: string[]): TweetItem[]

// Sort
function sortTweets(tweets: TweetItem[], order: SortOrder): TweetItem[]
  // "recent"          → sort by capturedAt descending
  // "oldest"          → sort by capturedAt ascending
  // "most-liked"      → sort by likesCount descending
  // "most-retweeted"  → sort by retweetsCount descending

// Derive unique tags across a tweet list
function getUniqueTags(tweets: TweetItem[]): string[]

// Derive unique authors
function getUniqueAuthors(tweets: TweetItem[]): { name: string; handle: string; avatarUrl?: string }[]

// Chip formatting
function formatTweetCount(n: number): string  // "1 Tweet" | "N Tweets"
function formatTagCount(n: number): string    // "N Tags"
function formatRelativeTime(iso: string): string  // "2h ago", "3 days ago"
function formatCreatedDate(iso: string): string   // "Oct 12"
```

These pure functions live in a new utility file `lib/collection-detail-utils.ts` so they are independently unit- and property-testable without mounting React components.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Metadata chips format correctly for any collection

*For any* `CollectionItem` with non-negative tweet count, unique tag count, valid `updatedAtTime`, and valid `createdAt`, the four metadata chips produced by `CollectionMetadata` SHALL render text matching:
- Tweet chip: `"1 Tweet"` when count is 1, `"N Tweets"` otherwise
- Tag chip: `"N Tags"` for any N
- Updated chip: text starting with `"Updated "`
- Created chip: text starting with `"Created "`

**Validates: Requirements 3.1, 3.2, 3.3, 3.4**

### Property 2: Collection_Projects shows only matching projects

*For any* array of `CollectionProjectItem` objects and any `collectionId`, the `CollectionProjects` component SHALL render exactly the projects whose `collectionId` equals the target — no more, no fewer.

**Validates: Requirements 4.1**

### Property 3: ProjectCard renders all required fields

*For any* `CollectionProjectItem`, the rendered `ProjectCard` SHALL contain the project title, a status badge, last-edited timestamp, output type label, and a "Continue" button — regardless of the specific field values.

**Validates: Requirements 4.2**

### Property 4: Collection_Items shows only tweets belonging to the collection

*For any* `TweetItem[]` array and any `collectionId`, after the `filterByCollection` function is applied, every tweet in the result SHALL have `collectionId` equal to the target, and no tweet with a different `collectionId` SHALL appear.

**Validates: Requirements 5.1**

### Property 5: Search filter — all results match query

*For any* non-empty search query string and any array of tweets, after `applySearch` is applied, every tweet in the result SHALL contain the query string (case-insensitive) in at least one of: `content`, `name`, or `handle`. No tweet that does not match SHALL appear.

**Validates: Requirements 5.2**

### Property 6: Sort ordering invariant

*For any* non-empty array of tweets and any `SortOrder` value, the result of `sortTweets` SHALL be monotonically ordered by the corresponding field:
- `"recent"` → `capturedAt` descending
- `"oldest"` → `capturedAt` ascending
- `"most-liked"` → `likesCount` descending
- `"most-retweeted"` → `retweetsCount` descending

**Validates: Requirements 5.3**

### Property 7: Tag filter — all results include at least one selected tag

*For any* non-empty set of active tag filters and any array of tweets, after `applyTagFilter` is applied, every tweet in the result SHALL have at least one of its `tags` present in the active filter set. No tweet with none of the selected tags SHALL appear.

**Validates: Requirements 5.4**

### Property 8: BulkCommandBar visibility and count accuracy

*For any* selection state, the `BulkCommandBar` SHALL be rendered if and only if the `selectedIds` array is non-empty. When rendered, the count displayed SHALL equal `selectedIds.length`.

**Validates: Requirements 5.6, 7.1, 7.2**

### Property 9: Bulk action invokes store method with correct IDs and clears selection

*For any* non-empty array of selected tweet IDs, applying any bulk action (add to collection, apply tags, archive, remove from collection) SHALL invoke the corresponding `WorkspaceStore` bulk method with exactly those tweet IDs, and the selection SHALL be empty after the action completes.

**Validates: Requirements 7.4**

### Property 10: Hover menu exposes all five actions for any tweet

*For any* `TweetItem`, the rendered `TweetHoverMenu` SHALL contain interactive elements for: View Original, Favorite, Archive, Manage Tags, and Remove from Collection.

**Validates: Requirements 6.1**

### Property 11: Boolean toggle actions are round-trips

*For any* tweet, applying a boolean toggle action (favorite or archive) twice in succession SHALL leave the corresponding field (`isFavorite` or `isArchived`) equal to its original value.

**Validates: Requirements 6.2, 6.3**

### Property 12: Remove from collection sets collectionId to null

*For any* tweet with a non-null `collectionId`, after the "Remove from Collection" action is invoked via `moveTweetToCollection(tweet.id, null)`, the tweet's `collectionId` in the store SHALL be `null`.

**Validates: Requirements 6.4**

### Property 13: Optimistic mutation rollback on API failure

*For any* optimistic mutation (toggle favorite, toggle archive, remove from collection), if the underlying API call rejects, the store state SHALL revert to the value it held immediately before the mutation was applied.

**Validates: Requirements 10.4**

### Property 14: Breadcrumb contains collection name

*For any* `CollectionItem`, the rendered `CollectionHeader` SHALL include a text node matching the collection's `name` within the breadcrumb trail.

**Validates: Requirements 2.1**

### Property 15: Archive action optimistically sets collection status

*For any* `CollectionItem` whose status is not `"archived"`, triggering the Archive secondary action SHALL immediately update the collection's status to `"archived"` in the store before the API response is received.

**Validates: Requirements 2.5**

---

## Error Handling

| Scenario | Behavior |
|---|---|
| Collection ID not found (`collection === undefined`) | Render not-found empty state with link to `/dashboard/collections`. Do not throw. |
| WorkspaceStore isLoading | Render skeleton placeholders for hero, projects section, tweet list. |
| API mutation failure | WorkspaceStore's `runOptimistic` reverts state and calls `toast.error(...)` via sonner. No additional error handling needed in page components. |
| Empty collection (no tweets) | Render distinct empty state in CollectionItems with "Add from Library" CTA linking to `/dashboard/library`. |
| No projects connected | Render empty state in CollectionProjects with "Create Project" CTA. |
| No tags matching filter | Render empty state in CollectionItems with "Clear Filters" button that resets `activeTagFilters` and `searchQuery`. |
| Search returns no results | Same as above — combined empty state for search + filter misses. |

---

## Testing Strategy

### Unit Tests (example-based)

Target the pure utility functions in `lib/collection-detail-utils.ts`:

- `formatTweetCount` — specific examples: 0, 1, 2, large numbers
- `formatTagCount` — 0, 1, many
- `formatRelativeTime` — specific timestamp examples at known offsets
- `formatCreatedDate` — ISO strings for specific months/days
- `applySearch` — specific tweet/query combinations including empty query (returns all)
- `applyTagFilter` — specific tag selections including empty filter (returns all)
- `sortTweets` — small lists with known expected orderings

Component unit tests:
- `CollectionHeader` — renders breadcrumb link, Create Project button, four secondary actions, More Actions dropdown
- `CollectionItemFilters` — sort dropdown triggers `onSortChange`, tag chip click triggers `onTagToggle`
- `TweetHoverMenu` — renders all five action buttons; each fires the correct callback
- `CollectionProjects` — renders empty state when `projects.length === 0`
- `CollectionItems` — renders BulkCommandBar when `selectedIds` is non-empty, hidden when empty
- Loading state — skeletons render when `isLoading === true`
- Not-found state — not-found message renders when collection is `undefined`

### Property-Based Tests

**Library**: [fast-check](https://github.com/dubzzz/fast-check) (TypeScript-native, already popular in the Next.js ecosystem)

**Configuration**: minimum 100 runs per property.

**Tag format**: `// Feature: collection-detail-page, Property {N}: {property_text}`

Each property maps to one `fc.property(...)` test:

**P1 — Metadata chip formatting**
```ts
// Feature: collection-detail-page, Property 1: metadata chips format correctly for any collection
fc.property(
  fc.record({
    tweetCount: fc.nat(),
    tagCount: fc.nat(),
    updatedAtTime: fc.date().map(d => d.toISOString()),
    createdAt: fc.date().map(d => d.toISOString()),
  }),
  ({ tweetCount, tagCount, updatedAtTime, createdAt }) => {
    const tweetChip = formatTweetCount(tweetCount);
    const tagChip = formatTagCount(tagCount);
    const updatedChip = `Updated ${formatRelativeTime(updatedAtTime)}`;
    const createdChip = formatCreatedDate(createdAt);
    expect(tweetChip).toMatch(tweetCount === 1 ? "1 Tweet" : /^\d+ Tweets$/);
    expect(tagChip).toMatch(/^\d+ Tags$/);
    expect(updatedChip).toMatch(/^Updated /);
    expect(createdChip).toMatch(/^[A-Z][a-z]+ \d+$/);
  }
)
```

**P4 — filterByCollection**
```ts
// Feature: collection-detail-page, Property 4: filterByCollection returns only matching tweets
fc.property(
  fc.array(tweetArbitrary),
  fc.string({ minLength: 1 }),
  (tweets, collectionId) => {
    const result = filterByCollection(tweets, collectionId);
    result.forEach(t => expect(t.collectionId).toBe(collectionId));
  }
)
```

**P5 — applySearch**
```ts
// Feature: collection-detail-page, Property 5: search filter returns only matching tweets
fc.property(
  fc.array(tweetArbitrary),
  fc.string({ minLength: 1 }),
  (tweets, query) => {
    const result = applySearch(tweets, query);
    const q = query.toLowerCase();
    result.forEach(t =>
      expect(
        t.content.toLowerCase().includes(q) ||
        t.name.toLowerCase().includes(q) ||
        t.handle.toLowerCase().includes(q)
      ).toBe(true)
    );
  }
)
```

**P6 — sortTweets ordering**
```ts
// Feature: collection-detail-page, Property 6: sortTweets produces correct ordering
fc.property(
  fc.array(tweetArbitrary, { minLength: 2 }),
  fc.constantFrom("recent", "oldest", "most-liked", "most-retweeted"),
  (tweets, order) => {
    const sorted = sortTweets(tweets, order as SortOrder);
    for (let i = 0; i < sorted.length - 1; i++) {
      // check ordering invariant for consecutive pairs
    }
  }
)
```

**P7 — applyTagFilter**
```ts
// Feature: collection-detail-page, Property 7: tag filter returns only tweets with selected tags
fc.property(
  fc.array(tweetArbitrary, { minLength: 1 }),
  fc.array(fc.string({ minLength: 1 }), { minLength: 1 }),
  (tweets, activeTags) => {
    const result = applyTagFilter(tweets, activeTags);
    result.forEach(t =>
      expect(t.tags.some(tag => activeTags.includes(tag))).toBe(true)
    );
  }
)
```

**P11 — Boolean toggle round-trips**
```ts
// Feature: collection-detail-page, Property 11: toggle actions are round-trips
// Tested against pure state logic in WorkspaceStore — mock the store, apply toggle twice, verify original value
```

**P12 — Remove from collection**
```ts
// Feature: collection-detail-page, Property 12: remove from collection sets collectionId to null
// Tested via store mock — any tweet with non-null collectionId, after moveTweetToCollection(id, null), collectionId === null
```

### Integration Tests

- Full page render with `id="col-1"`: verify CollectionHeader, CollectionHero, CollectionProjects, CollectionItems all mount without error.
- Rename dialog: open → submit → verify store `updateCollection` called with new name.
- Archive action: click → verify store `updateCollection` called with `{ status: "archived" }`.

### Snapshot Tests

- `CollectionMetadata` snapshot at various count values (0, 1, many).
- `TweetHoverMenu` snapshot to catch unintended button changes.
- `CollectionSidebar` skeleton placeholder snapshot (prevents unintended mutations to layout shell).