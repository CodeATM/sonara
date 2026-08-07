# Requirements Document

## Introduction

The Collection Detail Page is the primary reading and management surface for a single Sonara Collection — a curated body of knowledge built from saved tweets. It replaces the existing scaffold at `app/dashboard/collections/[id]/page.tsx` with a premium, editorial experience that communicates: what the collection is about, how much knowledge it contains, which projects are using it, and how to explore or act on the content inside it.

The page must feel like opening a research notebook — calm, intentional, and handcrafted — not like an admin dashboard or CRUD tool. It consumes the existing Sonara design system (shadcn/ui, Tailwind tokens, semantic color variables) and reuses existing components wherever possible.

Architecture context: Tweet Library → Collections → Projects → Outputs. A Collection can have zero, one, or many Projects. This page is about understanding and managing the Collection, not editing a Project.

---

## Glossary

- **Collection**: A curated set of tweets grouped around a theme or topic. The subject entity of this page.
- **Collection_Hero**: The top section of the page displaying the collection title, description, cover treatment, and metadata chips.
- **Collection_Header**: Breadcrumb navigation bar sitting above the hero, providing back navigation and primary/secondary actions.
- **Collection_Metadata**: Lightweight informational chips showing tweet count, tag count, last-updated timestamp, and created date.
- **Collection_Items**: The main content section listing tweets belonging to the collection, with search, sort, filter, and view controls.
- **Collection_Projects**: A section listing Projects that were created from this Collection.
- **Project_Card**: A refined card within Collection_Projects representing a single connected project.
- **Collection_Sidebar**: A supportive right-hand panel displaying summary stats, contributors, popular tags, recent activity, and optional related collections.
- **Tweet_Row**: A single tweet rendered inside Collection_Items in list view.
- **Tweet_Card**: A single tweet rendered inside Collection_Items in grid view.
- **Hover_Menu**: A contextual action tray that appears on hover over a Tweet_Row or Tweet_Card.
- **Bulk_Command_Bar**: A fixed bottom bar that appears when one or more tweets are selected, offering bulk actions.
- **Tag_Filter**: An interactive tag pill that filters Collection_Items to only show tweets sharing that tag.
- **WorkspaceStore**: The existing React context at `components/providers/workspace-store.tsx` used for optimistic state management.

---

## Requirements

### Requirement 1: Collection Hero Section

**User Story:** As a user, I want to see a visually distinct hero section at the top of the collection page, so that I can immediately understand the identity and theme of this collection.

#### Acceptance Criteria

1. THE Collection_Hero SHALL render the collection title in large, bold editorial typography using `text-3xl` or larger.
2. THE Collection_Hero SHALL render the collection description as a readable subtitle below the title.
3. THE Collection_Hero SHALL render Collection_Metadata chips in a horizontal row below the description showing tweet count, unique tag count, last-updated relative timestamp, and created-at date.
4. WHEN a collection has a `coverType` of `"pattern"`, `"artwork"`, `"media"`, or `"avatars"`, THE Collection_Hero SHALL render a subtle visual background treatment derived from the existing `CollectionCover` component or equivalent visual logic.
5. WHEN a collection has no cover image or cover value, THE Collection_Hero SHALL render a neutral default background treatment using design system tokens so the section still feels complete.
6. THE Collection_Hero SHALL use semantic color tokens exclusively — no hardcoded hex or RGB values.
7. THE Collection_Hero SHALL be fully responsive, reflowing gracefully from mobile (single-column) to desktop (full-width hero with side-by-side metadata and actions).

### Requirement 2: Collection Header and Primary Actions

**User Story:** As a user, I want clear navigation breadcrumbs and prominent primary/secondary action buttons, so that I know where I am and can act on the collection without hunting for controls.

#### Acceptance Criteria

1. THE Collection_Header SHALL render a breadcrumb trail showing at minimum "Collections → [Collection Name]" with the Collections segment being a navigable link to `/dashboard/collections`.
2. THE Collection_Header SHALL render a primary CTA button labelled "Create Project" that is visually distinct (filled, primary variant) and accessible.
3. THE Collection_Header SHALL render secondary action buttons for Rename, Share, Export, and Archive using the outline or ghost variant so they are visually subordinate to the primary CTA.
4. THE Collection_Header SHALL render a "More Actions" overflow dropdown containing less-frequent actions (Duplicate, Delete) to prevent toolbar clutter.
5. WHEN the Archive secondary action is triggered, THE Collection_Header SHALL optimistically update the collection status to `"archived"` via WorkspaceStore and show a toast confirmation.
6. WHEN the Rename action is triggered, THE Collection_Header SHALL open an inline dialog or modal using the existing `Dialog` component that allows the user to change the collection name and description, then persist changes via WorkspaceStore.
7. THE Collection_Header SHALL use existing `Button` component variants and shall not introduce custom button styles.

### Requirement 3: Collection Metadata Chips

**User Story:** As a user, I want lightweight metadata chips that give me a quick quantitative snapshot of the collection, so that I can understand its scope without reading through all the content.

#### Acceptance Criteria

1. THE Collection_Metadata SHALL display a chip showing the total tweet count formatted as "N Tweets" (or "1 Tweet" for singular).
2. THE Collection_Metadata SHALL display a chip showing the number of unique tags across all tweets in the collection, formatted as "N Tags".
3. THE Collection_Metadata SHALL display a chip showing the relative last-updated time, formatted as "Updated [time ago]" (e.g., "Updated 2h ago").
4. THE Collection_Metadata SHALL display a chip showing the collection creation date formatted as "Created [Month Day]" (e.g., "Created Oct 12").
5. WHEN a chip's data is unavailable or zero, THE Collection_Metadata SHALL still render the chip with a zero or placeholder value rather than hiding it, to preserve layout stability.
6. THE Collection_Metadata chips SHALL use muted foreground text and minimal borders consistent with the design system's "soft chip" aesthetic.

### Requirement 4: Connected Projects Section

**User Story:** As a user, I want to see all projects created from this collection displayed in a clean, readable list, so that I can understand what work is in progress and jump back into a project.

#### Acceptance Criteria

1. THE Collection_Projects section SHALL display all projects whose source collection matches the current collection ID.
2. EACH Project_Card SHALL communicate: project type (e.g., Podcast, Article, Newsletter, Thread, Research Brief), status badge, last-edited timestamp, output type label, and a "Continue" or primary action button.
3. THE Collection_Projects section SHALL NOT render a kanban board or podcast-specific workflow UI — it SHALL render a horizontal scroll or 2-column grid of refined Project_Cards.
4. WHEN the collection has no connected projects, THE Collection_Projects section SHALL render an empty state prompting the user to create a project via the "Create Project" primary CTA.
5. Project_Card items SHALL use generous whitespace and minimal borders consistent with the Sonara card aesthetic — no heavy card shadows or thick borders.
6. WHEN a "Continue" action on a Project_Card is clicked, THE Collection_Projects section SHALL navigate the user to the project detail page.

### Requirement 5: Collection Items — Tweet List

**User Story:** As a user, I want to read, search, filter, and manage the tweets inside a collection, so that I can understand what knowledge the collection contains and curate it effectively.

#### Acceptance Criteria

1. THE Collection_Items section SHALL display all tweets whose `collectionId` matches the current collection ID, loaded from WorkspaceStore.
2. THE Collection_Items section SHALL support a text search input that filters visible tweets by content, author name, or handle in real time using client-side filtering.
3. THE Collection_Items section SHALL support sorting by: Most Recent, Oldest First, Most Liked, Most Retweeted.
4. THE Collection_Items section SHALL support tag-based filtering via interactive Tag_Filter chips rendered above the list — clicking a tag chip filters the list to tweets that include that tag.
5. THE Collection_Items section SHALL provide a list/grid toggle that switches between Tweet_Row (list) and Tweet_Card (grid) layouts.
6. THE Collection_Items section SHALL support multi-select via checkboxes on each tweet, and WHEN one or more tweets are selected, THE Bulk_Command_Bar SHALL appear at the bottom of the viewport.
7. WHEN no tweets match the current search or filter state, THE Collection_Items section SHALL display a clear empty state message with an option to clear filters.
8. WHEN the collection contains no tweets at all, THE Collection_Items section SHALL display a distinct empty state prompting the user to add tweets from the Tweet Library.
9. THE Collection_Items section SHALL support keyboard navigation between tweet rows using arrow keys.

### Requirement 6: Tweet Row Quick Actions

**User Story:** As a user, I want fast access to tweet-level actions without navigating away from the collection, so that I can manage individual tweets efficiently while staying in context.

#### Acceptance Criteria

1. WHEN a user hovers over a Tweet_Row or Tweet_Card, THE Hover_Menu SHALL appear with icon buttons for: View Original (external link), Favorite, Archive, Manage Tags, Remove from Collection.
2. WHEN the Favorite action is triggered, THE Hover_Menu SHALL optimistically toggle the tweet's `isFavorite` state via WorkspaceStore and reflect the change immediately in the UI.
3. WHEN the Archive action is triggered, THE Hover_Menu SHALL optimistically toggle the tweet's `isArchived` state via WorkspaceStore.
4. WHEN the Remove from Collection action is triggered, THE Hover_Menu SHALL remove the tweet from the collection by setting its `collectionId` to `null` via WorkspaceStore and remove it from the Collection_Items list.
5. WHEN the Manage Tags action is triggered, THE Hover_Menu SHALL open the existing `TagPickerContent` popover to allow tag management on that tweet.
6. THE Hover_Menu SHALL be keyboard accessible — each action shall be reachable via Tab and activatable via Enter or Space.

### Requirement 7: Bulk Actions

**User Story:** As a user, I want to select multiple tweets and apply actions to all of them at once, so that I can manage large collections efficiently.

#### Acceptance Criteria

1. THE Bulk_Command_Bar SHALL appear fixed at the bottom of the viewport with a fade-in/slide-up animation when one or more tweets are selected.
2. THE Bulk_Command_Bar SHALL display the count of selected tweets.
3. THE Bulk_Command_Bar SHALL provide bulk actions: Add to Collection, Apply Tags, Archive, Remove from Collection.
4. WHEN a bulk action is applied, THE Bulk_Command_Bar SHALL invoke the corresponding WorkspaceStore bulk method and clear the selection after completion.
5. THE Bulk_Command_Bar SHALL provide a dismiss/clear-selection button that deselects all tweets and hides the bar.
6. THE Bulk_Command_Bar SHOULD reuse or adapt the existing `BulkCommandBar` component from `components/dashboard/library/bulk-command-bar.tsx` rather than creating a new one.

### Requirement 8: Collection Sidebar

**User Story:** As a user, I want a supportive sidebar showing collection summary information, so that I can reference key metadata and navigate related content without leaving the page.

#### Acceptance Criteria

1. THE Collection_Sidebar SHALL display a summary section showing total tweet count, total tag count, collection status badge, and creation date.
2. THE Collection_Sidebar SHALL display a Contributors section listing unique tweet authors with their avatar and handle.
3. THE Collection_Sidebar SHALL display a Popular Tags section showing the most-frequent tags across collection tweets as interactive Tag_Filter chips.
4. THE Collection_Sidebar SHALL display a Recent Activity section showing the most recently updated or added tweets with author and timestamp.
5. WHERE a Related Collections feature is configured, THE Collection_Sidebar SHALL display a Related Collections section linking to other collections sharing tags.
6. THE Collection_Sidebar SHALL use soft spacing and minimal visual weight — no heavy card containers or stacked borders — so it remains supportive and not dominant.
7. WHEN the viewport is below the `lg` breakpoint, THE Collection_Sidebar SHALL collapse into a non-visible state or an accordion/sheet, so the main content area takes priority on smaller screens.

### Requirement 9: Design System Compliance

**User Story:** As a developer and designer, I want every component on this page to use only existing design system primitives and tokens, so that the page seamlessly integrates with every other Sonara dashboard screen.

#### Acceptance Criteria

1. THE Collection_Detail_Page SHALL exclusively use semantic color tokens (`bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`, `text-primary`, etc.) and SHALL NOT hardcode any hex, RGB, or HSL color values.
2. THE Collection_Detail_Page SHALL use only existing shadcn/ui component primitives from `components/ui/` (Button, Badge, Input, Avatar, Dropdown, Dialog, Popover, Tooltip, etc.).
3. THE Collection_Detail_Page SHALL use the existing `CollectionStatus` component for rendering status badges.
4. THE Collection_Detail_Page SHALL use the existing `CollectionCover` component or its visual logic for hero background treatment.
5. THE Collection_Detail_Page SHALL avoid introducing new third-party dependencies not already present in the project.
6. THE Collection_Detail_Page SHALL follow the spacing philosophy defined in the design system: generous whitespace, 8px grid, cards that breathe, preference for whitespace over borders.
7. THE Collection_Detail_Page SHALL implement motion according to design system guidelines: 200ms hover transitions, 300ms page transitions, subtle scale/translate hover effects, no overanimation.

### Requirement 10: Empty and Loading States

**User Story:** As a user, I want the page to handle loading, missing data, and empty collections gracefully, so that I never see broken or confusing UI.

#### Acceptance Criteria

1. WHEN the collection data is loading, THE Collection_Detail_Page SHALL render skeleton placeholders for the hero, projects, and tweet list sections that match the approximate shape of the real content.
2. WHEN the requested collection ID does not exist or cannot be found, THE Collection_Detail_Page SHALL render a friendly not-found state with a navigation link back to the Collections list.
3. WHEN a section has no data (e.g., no projects, no tweets, no tags), THE Collection_Detail_Page SHALL render a contextual empty state with descriptive text and an appropriate CTA, rather than rendering nothing or showing zero-count placeholders only.
4. IF a WorkspaceStore mutation fails, THEN THE Collection_Detail_Page SHALL roll back the optimistic update and display an error toast using `sonner`.

### Requirement 11: Accessibility

**User Story:** As a user relying on assistive technology, I want the Collection Detail Page to be navigable and understandable, so that I can use all features regardless of my input method.

#### Acceptance Criteria

1. THE Collection_Detail_Page SHALL provide descriptive `aria-label` or `title` attributes on all icon-only interactive elements.
2. THE Collection_Detail_Page SHALL maintain a logical heading hierarchy (h1 for collection title, h2/h3 for section headings) throughout the page structure.
3. THE Collection_Detail_Page SHALL ensure all interactive elements (buttons, checkboxes, links, dropdowns) are reachable and operable via keyboard navigation.
4. THE Collection_Detail_Page SHALL use Radix UI primitives (via shadcn/ui) for dialogs, popovers, dropdowns, and tooltips to ensure correct `role`, `aria-expanded`, `aria-controls`, and focus-trap behavior.
5. WHEN color alone is used to convey state (e.g., status badges), THE Collection_Detail_Page SHALL also communicate state through text labels or icons so it is not color-dependent.

### Requirement 12: Responsive Layout

**User Story:** As a user on mobile or tablet, I want the collection detail page to adapt gracefully to smaller viewports, so that I can use the page on any device.

#### Acceptance Criteria

1. THE Collection_Detail_Page SHALL use a single-column layout on viewports below the `md` breakpoint (768px).
2. THE Collection_Detail_Page SHALL use a two-column layout (main content + sidebar) on viewports at and above the `lg` breakpoint (1024px).
3. THE Collection_Header action buttons SHALL collapse into a condensed group or overflow dropdown on viewports below `sm` (640px) so they do not overflow the header row.
4. THE Collection_Items section SHALL maintain readable tweet content at all breakpoints without horizontal overflow.
5. THE Collection_Projects section SHALL reflow from a two-column grid to a single-column stack on viewports below `md`.
