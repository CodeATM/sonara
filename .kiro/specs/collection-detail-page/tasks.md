# Implementation Plan: Collection Detail Page

## Overview

Replace the existing scaffold at `app/dashboard/collections/[id]/page.tsx` with a premium editorial reading and management surface. Implementation is split into six phases: foundation, leaf components, section components, page assembly, polish, and tests.

All components use the existing Sonara design system (shadcn/ui, Tailwind semantic tokens, `WorkspaceStore`). No new third-party runtime dependencies are introduced. Tests use vitest + fast-check (dev-only).

---

## Tasks

- [x] 1. Foundation — types, mock data, and utility functions
  - [x] 1.1 Extend mock data with `CollectionProjectItem` type and update `mockProjectItems`
    - Add `CollectionProjectItem` interface (extends `ProjectItem` with `collectionId: string | null`, `outputType: "Podcast" | "Article" | "Newsletter" | "Thread" | "Research Brief"`, `lastEditedAt: string`) to `lib/mock-dashboard-data.ts`
    - Annotate each `mockProjectItems` entry with `collectionId` (map proj-1 and proj-2 to `"col-1"`, proj-3 to `"col-3"`) and a reasonable `outputType` and `lastEditedAt`
    - Export `CollectionProjectItem` so downstream components can import it
    - _Requirements: 4.1, 4.2_

  - [x] 1.2 Create `lib/collection-detail-utils.ts` with all pure filtering, sorting, and formatting functions
    - Implement and export: `filterByCollection`, `applySearch`, `applyTagFilter`, `sortTweets` (all four `SortOrder` variants), `getUniqueTags`, `getUniqueAuthors`
    - Implement and export chip formatters: `formatTweetCount`, `formatTagCount`, `formatRelativeTime`, `formatCreatedDate`
    - Export `SortOrder` type: `"recent" | "oldest" | "most-liked" | "most-retweeted"`
    - No React imports — pure TypeScript only
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 5.2, 5.3, 5.4_

- [-] 2. Leaf components — standalone, no child component dependencies
  - [x] 2.1 Create `components/dashboard/collections/collection-metadata.tsx`
    - Accept props: `tweetCount: number`, `uniqueTagCount: number`, `updatedAtTime: string`, `createdAt: string`
    - Render four `<Badge variant="outline">` chips using `formatTweetCount`, `formatTagCount`, `formatRelativeTime`, `formatCreatedDate` from the utils file
    - Use `Layers`, `Tag`, `Clock`, `Calendar` icons from lucide-react
    - Use only semantic color tokens; no hardcoded hex values
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 9.1_

  - [ ]* 2.2 Write property test for `CollectionMetadata` chip formatting (Property 1)
    - Install vitest and fast-check as dev dependencies: `npm install -D vitest @vitejs/plugin-react fast-check` and create `vitest.config.ts`
    - `// Feature: collection-detail-page, Property 1: metadata chips format correctly for any collection`
    - Use `fc.record({ tweetCount: fc.nat(), tagCount: fc.nat(), updatedAtTime: fc.date().map(d => d.toISOString()), createdAt: fc.date().map(d => d.toISOString()) })`
    - Assert tweet chip matches `"1 Tweet"` when count is 1, `/^\d+ Tweets$/` otherwise; tag chip matches `/^\d+ Tags$/`; updated chip starts with `"Updated "`; created chip matches `/^[A-Z][a-z]+ \d+$/`
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

  - [x] 2.3 Create `components/dashboard/collections/collection-search.tsx`
    - Accept props: `value: string`, `onChange: (value: string) => void`
    - Thin wrapper around the `<Input>` primitive with a `Search` icon on the left and an `<X>` clear button that appears when `value` is non-empty
    - Match the search input pattern from `app/dashboard/collections/page.tsx`
    - _Requirements: 5.2_

  - [x] 2.4 Create `components/dashboard/collections/collection-item-filters.tsx`
    - Accept props: `sortOrder: SortOrder`, `onSortChange`, `activeTags: string[]`, `allTags: string[]`, `onTagToggle`, `onClearFilters`
    - Render a sort `DropdownMenu` with four options (Most Recent, Oldest First, Most Liked, Most Retweeted)
    - Render a horizontally scrollable row of `<Badge>` tag-filter chips; active tags use `bg-primary/10 text-primary border-primary/25`
    - Render a "Clear" `<Button variant="ghost">` when any filter is active
    - Export `SortOrder` type re-exported from utils
    - _Requirements: 5.3, 5.4_

  - [x] 2.5 Create `components/dashboard/collections/tweet-hover-menu.tsx`
    - Accept props: `tweet: TweetItem`
    - Render five icon-buttons in a floating glass pill (same visual pattern as `TweetCard`'s hover console): View Original (`ExternalLink`), Favorite (`Star`), Archive (`Archive`), Manage Tags (`Tag`), Remove from Collection (`FolderMinus`)
    - Wire each button to the corresponding `useWorkspaceStore` action: `toggleFavorite`, `toggleArchive`, `moveTweetToCollection(tweet.id, null)`, and open `TagPickerContent` via `Popover` for Manage Tags
    - View Original opens `https://twitter.com/i/web/status/{tweet.id}` in a new tab
    - Each button must have an `aria-label` and be reachable via Tab + Enter/Space
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 11.1_

  - [ ]* 2.6 Write property test for `TweetHoverMenu` — five actions always present (Property 10)
    - `// Feature: collection-detail-page, Property 10: hover menu exposes all five actions for any tweet`
    - Use `fc.record({ ... })` to generate arbitrary `TweetItem` objects
    - Assert rendered output contains buttons with aria-labels for all five actions
    - _Requirements: 6.1_

  - [x] 2.7 Create `components/dashboard/collections/project-card.tsx`
    - Accept props: `project: CollectionProjectItem`
    - Render inside `<Card>`: project title, `<CollectionStatus>` badge (map `ProjectItem["tag"]` to a `CollectionItem["status"]`-compatible value or use a simple badge), `lastEditedAt` formatted with `formatRelativeTime`, `outputType` label, and a "Continue" `<Button>` that calls `router.push(\`/dashboard/projects/\${project.id}\`)`
    - Border at `border-border/15`; no heavy shadows; generous whitespace
    - _Requirements: 4.2, 4.5, 9.2, 9.6_

  - [ ]* 2.8 Write unit tests for `ProjectCard` — required fields always present (Property 3)
    - `// Feature: collection-detail-page, Property 3: ProjectCard renders all required fields`
    - Use `fc.record(...)` to generate arbitrary `CollectionProjectItem` objects
    - Assert title, status badge, last-edited timestamp, output type label, and "Continue" button are all present in the rendered output
    - _Requirements: 4.2_

- [x] 3. Section components
  - [x] 3.1 Create `components/dashboard/collections/collection-hero.tsx`
    - Accept props: `collection: CollectionItem`, `tweetCount: number`, `uniqueTagCount: number`
    - Render `CollectionCover` (existing) as an absolutely positioned decorative band behind the hero content
    - Render `<h1>` with `text-3xl font-extrabold tracking-tight` for the collection title
    - Render `<p>` with `text-sm text-muted-foreground leading-relaxed` for the description
    - Render `<CollectionMetadata>` chip row below the description
    - Fully responsive: single-column on mobile, full-width hero on desktop
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 9.1, 11.2_

  - [x] 3.2 Create `components/dashboard/collections/collection-projects.tsx`
    - Accept props: `collectionId: string`, `projects: CollectionProjectItem[]`
    - Render `<h2>` heading "Projects"
    - Render a 2-column grid (reflowing to 1 column below `md`) of `<ProjectCard>` components
    - Render an empty state with "Create Project" CTA linking to `/dashboard/projects/new?collectionId={id}` when `projects.length === 0`
    - _Requirements: 4.1, 4.3, 4.4, 9.6, 12.5_

  - [ ]* 3.3 Write property test — `CollectionProjects` shows only matching projects (Property 2)
    - `// Feature: collection-detail-page, Property 2: CollectionProjects renders only projects matching collectionId`
    - Generate arbitrary `CollectionProjectItem[]` array and an arbitrary `collectionId`
    - Mount component and assert only projects whose `collectionId` equals the target are rendered
    - _Requirements: 4.1_

  - [x] 3.4 Create `components/dashboard/collections/tweet-row.tsx`
    - Accept props: `tweet: TweetItem`, `isSelected: boolean`, `onSelectToggle: () => void`
    - Compact list-row layout inspired by `TweetListItem`: author avatar + name/handle, truncated content, tag pills, captured time
    - Show `<Checkbox>` (visible on hover or when selected) for multi-select
    - Show `<TweetHoverMenu>` on `group-hover` (opacity transition, same pattern as existing list components)
    - Support keyboard navigation: respond to `ArrowUp`/`ArrowDown` via `onKeyDown` to move focus to sibling rows
    - _Requirements: 5.1, 5.6, 5.9, 6.1, 9.7_

  - [x] 3.5 Create `components/dashboard/collections/collection-items.tsx`
    - Accept props: `tweets: TweetItem[]` (pre-filtered to this collection), `collectionId: string`
    - Own local state: `searchQuery`, `sortOrder`, `activeTagFilters`, `selectedIds`, `viewMode` (`"list" | "grid"`)
    - Derive `filteredTweets` via `useMemo` chaining `applySearch → applyTagFilter → sortTweets` from utils
    - Derive `allTags` via `getUniqueTags` from utils
    - Render `<CollectionSearch>` + `<CollectionItemFilters>` control row with a list/grid view toggle (`LayoutList` / `LayoutGrid` icons)
    - Render `<TweetRow>` list in list mode, `<TweetCard>` (re-use `components/dashboard/library/tweet-card.tsx`) in grid mode
    - Render `<BulkCommandBar>` (from `components/dashboard/library/bulk-command-bar.tsx`) when `selectedIds.length > 0`
    - Render empty state when `tweets.length === 0` (prompt "Add from Library" → `/dashboard/library`)
    - Render filter-empty state when `filteredTweets.length === 0` and filters are active (with "Clear Filters" button)
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 7.6_

  - [ ]* 3.6 Write property tests for pure filter/sort utilities (Properties 4, 5, 6, 7)
    - `// Feature: collection-detail-page, Property 4: filterByCollection returns only matching tweets`
    - `// Feature: collection-detail-page, Property 5: search filter returns only matching tweets`
    - `// Feature: collection-detail-page, Property 6: sortTweets produces correct ordering`
    - `// Feature: collection-detail-page, Property 7: tag filter returns only tweets with selected tags`
    - Test all four functions against arbitrary tweet arrays using fast-check arbitraries
    - For P6: verify consecutive-pair ordering invariants for all four `SortOrder` values
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

  - [ ]* 3.7 Write unit tests for `CollectionItems` — BulkCommandBar visibility (Property 8)
    - `// Feature: collection-detail-page, Property 8: BulkCommandBar visible iff selectedIds non-empty`
    - Mount `CollectionItems` with a mock tweet list; assert `BulkCommandBar` is absent with no selection, present after selecting a tweet, and the displayed count equals `selectedIds.length`
    - _Requirements: 5.6, 7.1, 7.2_

  - [x] 3.8 Create `components/dashboard/collections/collection-sidebar.tsx` (placeholder shell)
    - Accept props: `collection: CollectionItem`, `tweets: TweetItem[]`
    - Render a container `<aside>` with `sticky top-6` and `hidden lg:block` responsive classes
    - Stub four interior sections (Summary, Contributors, Popular Tags, Recent Activity) with skeleton-like `<Skeleton>` placeholders using `components/ui/skeleton.tsx`
    - Full implementation is explicitly out of scope; the shell must make the two-column layout correct
    - _Requirements: 8.7, 12.2_

- [x] 4. Checkpoint — wire utilities and leaf components
  - Ensure all pure utility functions in `lib/collection-detail-utils.ts` have no TypeScript errors
  - Ensure all leaf and section components resolve imports without errors
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Page assembly — `CollectionHeader` and page entry point
  - [x] 5.1 Create `components/dashboard/collections/collection-header.tsx`
    - Accept props: `collection: CollectionItem`, `onRename: () => void`, `onArchive: () => void`
    - Render breadcrumb: `<Link href="/dashboard/collections">Collections</Link> › {collection.name}`
    - Render primary CTA `<Button>` "Create Project" navigating to `/dashboard/projects/new?collectionId={id}` via `useRouter`
    - Render secondary ghost buttons: Rename, Share, Export, Archive
    - Render "More Actions" `<DropdownMenu>` with Duplicate and Delete items
    - On `< sm` viewports: collapse secondary actions into a `<DropdownMenu>` overflow — use `hidden sm:flex` / `sm:hidden` utility classes
    - Archive action calls `onArchive` prop (optimistic update handled in page)
    - Rename action calls `onRename` prop (dialog managed in page)
    - Use only existing `Button` variants; no custom button styles
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.7, 9.2, 11.1, 12.3_

  - [ ]* 5.2 Write unit test for `CollectionHeader` — breadcrumb contains collection name (Property 14)
    - `// Feature: collection-detail-page, Property 14: breadcrumb contains collection name`
    - Generate arbitrary `CollectionItem` objects with fast-check
    - Assert the rendered breadcrumb contains a text node matching `collection.name`
    - _Requirements: 2.1_

  - [x] 5.3 Replace `app/dashboard/collections/[id]/page.tsx` with the new `CollectionDetailPage`
    - Mark `"use client"`; read `params.id` via `useParams()`
    - Pull `tweets`, `collections`, `updateCollection`, `isLoading` from `useWorkspaceStore()`
    - Derive `collectionTweets`, `uniqueTags` via `useMemo` using utility functions
    - Derive `collectionProjects` by filtering extended `mockProjectItems` by `collectionId === id`
    - Manage local state: `isRenameOpen: boolean`
    - Render skeleton placeholders (using `<Skeleton>`) for hero, projects, and tweet list when `isLoading === true`
    - Render not-found state with `<Link href="/dashboard/collections">` when `collection === undefined`
    - Render rename `<Dialog>` (from `components/ui/dialog.tsx`) with an `<Input>` for name and `<Textarea>` for description; on submit call `updateCollection(id, { name, description })`
    - Handle archive: call `updateCollection(id, { status: "archived" })` optimistically; show toast via sonner
    - Two-column layout: `<main>` takes the left column, `<CollectionSidebar>` takes the right (hidden below `lg`)
    - Wire `CollectionHeader`, `CollectionHero`, `CollectionProjects`, `CollectionItems`, `CollectionSidebar` together
    - _Requirements: 1.7, 2.5, 2.6, 10.1, 10.2, 10.3, 10.4, 11.2, 12.1, 12.2_

  - [ ]* 5.4 Write unit tests — archive action optimistically sets status (Property 15)
    - `// Feature: collection-detail-page, Property 15: archive action sets status to "archived" optimistically`
    - Mock `useWorkspaceStore` with a spy on `updateCollection`
    - Generate arbitrary `CollectionItem` objects whose status is not `"archived"` using fast-check
    - Click the Archive button and assert `updateCollection` was called with `{ status: "archived" }` before any async resolution
    - _Requirements: 2.5_

- [x] 6. Polish — loading/empty/error states, accessibility, responsive behavior
  - [x] 6.1 Implement skeleton loading states in the page
    - Hero skeleton: a tall `<Skeleton>` block matching the hero height, plus three narrow `<Skeleton>` chips in a row
    - Projects skeleton: two `<Skeleton>` card blocks in a row
    - Tweet list skeleton: six `<Skeleton>` rows of varying width
    - Skeletons must use `bg-muted animate-pulse` (via `<Skeleton>` component) and match the approximate shape of real content
    - _Requirements: 10.1_

  - [x] 6.2 Implement not-found and empty states
    - Not-found state: render a centered card with a `BookOpen` icon, heading, description, and `<Link>` back to `/dashboard/collections` — triggered when `collection === undefined`
    - Collection empty (no tweets): render in `CollectionItems` with a `Layers` icon, heading, and `<Button>` linking to `/dashboard/library` — triggered when `tweets.length === 0`
    - Projects empty: render in `CollectionProjects` with a `FolderPlus` icon, heading, and "Create Project" CTA — triggered when `projects.length === 0`
    - Filter empty: render in `CollectionItems` with a "Clear Filters" `<Button>` — triggered when `filteredTweets.length === 0` and filters/search are active
    - _Requirements: 10.2, 10.3, 4.4, 5.7, 5.8_

  - [x] 6.3 Add motion and hover transitions per design system guidelines
    - BulkCommandBar: already has `animate-in fade-in slide-in-from-bottom-4 duration-300` — verify it appears/disappears correctly
    - TweetHoverMenu: `opacity-0 group-hover:opacity-100 transition-all duration-200` (same pattern as existing hover consoles)
    - TweetRow hover: `hover:bg-secondary/25 transition-all` (matches `TweetListItem` pattern)
    - All interactive elements: `transition-colors duration-200` on hover
    - No animations exceeding 300ms; no overanimation
    - _Requirements: 9.7_

  - [x] 6.4 Audit accessibility across all new components
    - Verify logical heading hierarchy: `<h1>` for collection title in `CollectionHero`, `<h2>` for "Projects" and "Items" section headings, `<h3>` where nested
    - Verify all icon-only buttons have `aria-label` (audit `CollectionHeader`, `TweetHoverMenu`, `CollectionSearch` clear button, `CollectionItemFilters`)
    - Verify all Radix UI primitives (Dialog, Popover, DropdownMenu, Tooltip) have correct `role`, `aria-expanded`, focus-trap behavior
    - Verify status badges communicate state via text labels (not color alone) — `CollectionStatus` already does this; verify `ProjectCard` also does
    - Verify `TweetRow` keyboard navigation (ArrowUp/ArrowDown between rows)
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5_

  - [x] 6.5 Verify responsive layout breakpoints
    - Below `md` (768px): single-column, sidebar hidden, projects stack to one column, header actions collapse
    - At `lg` (1024px)+: two-column layout with sticky sidebar visible
    - Below `sm` (640px): header secondary actions collapse into overflow dropdown
    - Ensure no horizontal overflow at any breakpoint in `CollectionItems` tweet content
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5_

- [ ] 7. Property-based and unit tests — WorkspaceStore mutations
  - [ ]* 7.1 Write property tests for boolean toggle round-trips (Property 11)
    - `// Feature: collection-detail-page, Property 11: toggle actions are round-trips`
    - Generate arbitrary `TweetItem[]` and a random index; apply `toggleFavorite` twice via `WorkspaceStore` logic (unit-test the store function directly or mock `runOptimistic`)
    - Assert `isFavorite` and `isArchived` return to their original values after two toggles
    - _Requirements: 6.2, 6.3_

  - [ ]* 7.2 Write property test — remove from collection sets `collectionId` to null (Property 12)
    - `// Feature: collection-detail-page, Property 12: remove from collection sets collectionId to null`
    - Generate arbitrary `TweetItem` objects with a non-null `collectionId`
    - Call `moveTweetToCollection(tweet.id, null)` on a mocked store and assert the resulting tweet's `collectionId` is `null`
    - _Requirements: 6.4_

  - [ ]* 7.3 Write property test — bulk action invokes store and clears selection (Property 9)
    - `// Feature: collection-detail-page, Property 9: bulk action invokes store method with correct IDs and clears selection`
    - Use `fc.array(fc.string({ minLength: 1 }), { minLength: 1 })` for selected IDs
    - Mock each bulk store method; assert each is called with exactly those IDs; assert selection is cleared after action
    - _Requirements: 7.4_

- [x] 8. Final checkpoint
  - Run `npm run typecheck` and resolve all TypeScript errors
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Properties 13 (optimistic rollback) is already guaranteed by `runOptimistic` in `WorkspaceStore`; no new test task is required — the store already handles it and is covered by its own tests
- The `CollectionSidebar` is a shell only — interior sections are stubbed; full implementation is a future task
- `fast-check` property tests require installing vitest + fast-check; this is covered in task 2.2 before any property test runs
