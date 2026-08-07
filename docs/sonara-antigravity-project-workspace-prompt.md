# Antigravity Implementation Prompt — Sonara Dynamic Project Workspace + Article Editorial Suite

Implement the **Sonara Project Workspace** based on the attached Stitch designs.

The screenshots are the **visual reference**, but the implementation must follow the existing Sonara architecture, component patterns, API layer, design system, and project model.

This is not a request to create a static reproduction of the screenshots.

Build the actual production-ready Project architecture and Article experience behind the design.

---

## 1. Core Architectural Requirement

Sonara has multiple Project types.

Current non-podcast project types:

```ts
article
thread
newsletter
social_post
custom
```

Podcast is a separate experience:

```ts
podcast → AI Studio
```

**Do not implement Podcast inside this Project Workspace.**

Podcast projects must continue to route/open into the existing **AI Studio** experience.

For the normal Project page, implement a single dynamic Project workspace that conditionally renders the appropriate experience based on the project type.

Conceptually:

```tsx
<ProjectPage project={project}>
  <ProjectHeader />

  {project.type === "article" && <ArticleProject />}
  {project.type === "thread" && <ThreadProject />}
  {project.type === "newsletter" && <NewsletterProject />}
  {project.type === "social_post" && <SocialPostProject />}
  {project.type === "custom" && <CustomProject />}
</ProjectPage>
```

Do NOT create duplicated project pages for every type.

Use a reusable project shell and type-specific renderers.

Prefer a scalable registry/configuration approach if that fits the existing codebase:

```ts
const projectRenderers = {
  article: ArticleProject,
  thread: ThreadProject,
  newsletter: NewsletterProject,
  social_post: SocialPostProject,
  custom: CustomProject,
}
```

The architecture should make adding another project type later straightforward.

---

## 2. Project → Collection Relationship

The most important data relationship must remain intact:

```text
Tweet
   ↓
Collection
   ↓
Project
   ↓
Output
```

A Project does not independently become the source of truth for Tweets.

The **Collection is the source context for the Project**.

For Article:

```text
Article Project
      ↓
Source Collection
      ↓
Tweets
      ↓
Tags / metadata
```

When generating an Article, Sonara should use the connected Collection as the research context.

The Article UI must therefore make the relationship explicit:

```text
SOURCE COLLECTION

AI Agents Research

24 Tweets · 8 Tags
```

Do not make this look like an unrelated "Sources" list.

Use the terminology:

**Source Collection**

where appropriate.

---

## 3. Use the Existing Sonara Stack

Do not introduce unnecessary libraries or replace existing architecture.

Existing frontend stack:

- Next.js 15
- React
- TypeScript
- Tailwind CSS v4
- shadcn/ui
- Lucide React
- TanStack Query
- React Hook Form
- Zod
- Framer Motion
- Sonner
- next-themes

For the Article editorial suite use:

### Editor

**Tiptap**

Use Tiptap as the actual document/editor engine.

Do not implement the editor as:

- textarea
- contenteditable from scratch
- Markdown textarea
- simple rich-text component

The editor must have a real structured document model.

Recommended architecture:

```text
Tiptap
   ↓
Article document
   ↓
Sonara editorial commands
   ↓
AI actions
   ↓
Persisted project content
```

Use Zustand only if the existing codebase needs a dedicated workspace/UI state layer.

Use dnd-kit for reorderable article outline elements where necessary.

Do not introduce another state-management library if an existing project pattern already handles the requirement.

---

## 4. Screen 1 — Article Generation Configuration

Implement the first Stitch screen as the **Article generation entry state**.

The user should see:

```text
Drafting something
brilliant?
```

with two options:

### Generate from Collection

This is the primary Sonara workflow.

Show the connected Collection:

```text
AI Agents Research
24 Sources
```

Explain:

"Use your curated knowledge base to automatically structure and draft an article."

### Start Writing Manually

This should open the same Article Editorial Suite but with an empty document.

The user can still access the Collection and AI at any time.

---

## 5. Generation Configuration

The right-side Generation Config panel should be implemented as a real form.

Use:

```text
React Hook Form
+
Zod
```

for validation.

Configuration should support:

### Primary Goal

Examples:

- Explain & Educate
- Analyze & Compare
- Opinion & Thesis
- How-to Guide

### Target Audience

Examples:

- Developers
- Engineers
- Creators
- Founders
- General Audience

### Voice & Tone

Use the visual slider approach from the Stitch design.

Examples:

Professional ↔ Conversational

Concise ↔ Descriptive

### Target Length

Short
Medium
Long

Show approximate word ranges.

---

## 6. Generation Must Use the Collection

When the user clicks:

**Generate Draft**

do not simply send the title/configuration to the AI.

The generation request must be associated with the Project's connected Collection.

The conceptual request is:

```text
Project
+
Project configuration
+
Source Collection
+
Collection Tweets
+
Collection metadata
```

The AI generation pipeline should therefore understand:

```text
project.collectionId
```

and use that Collection as its source context.

Do not duplicate the Collection's Tweets into a second unrelated frontend state structure just for generation.

Use the existing API/data layer.

---

## 7. Generation State

Implement a real generation state.

Do not use an indefinite spinner.

Show progress similar to:

```text
ANALYZING COLLECTION

✓ Reading collection
✓ Processing tweets
✓ Identifying themes
✓ Connecting related ideas
✓ Building article outline
● Writing article
```

Use the actual backend generation state if the API exposes one.

Do not fake progress as completed work if the backend has real status information.

Handle:

```text
idle
loading
generating
success
error
```

properly.

---

## 8. Article Editorial Workspace

The second Stitch screen is the primary Article workspace.

Implement this as a proper editorial application.

Structure:

```text
┌────────────────────────────────────────────────────┐
│ Project Header                                     │
├──────────────┬──────────────────────┬──────────────┤
│ Source       │ Article Editor       │ Outline /    │
│ Collection   │                      │ Review / AI  │
│              │ Document Canvas      │              │
│ Sources      │                      │              │
└──────────────┴──────────────────────┴──────────────┘
```

The editor is the primary focus.

---

## 9. Source Collection Sidebar

Left sidebar:

```text
SOURCE COLLECTION

AI Agents Research
24 Tweets · 8 Tags

[Analyze Collection]
```

Then:

```text
RELEVANT SOURCES
```

Show Tweet previews.

Each source should show:

- relevant Tag
- Tweet text
- timestamp
- source action
- Insert / use source action

The user should be able to inspect the underlying Tweet without leaving the Project.

Do not invent Tweet data.

Use the existing Tweet/Collection API and types.

---

## 10. Article Editor

Use Tiptap.

The editor should support a proper editorial document model.

At minimum support:

### Blocks

- Paragraph
- H1
- H2
- H3
- H4
- Blockquote
- Bulleted list
- Numbered list
- Checklist
- Divider
- Code block
- Callout
- Image
- Table

### Inline formatting

- Bold
- Italic
- Underline
- Strikethrough
- Inline code
- Highlight
- Link

### Editor operations

- Undo
- Redo
- Find
- Replace
- Insert
- Keyboard shortcuts
- Slash commands

Do not put every control visibly on screen.

Use grouped toolbar controls and shadcn popovers/dropdowns.

---

## 11. Custom Sonara Editor Extensions

Where required, create custom Tiptap extensions/nodes for Sonara.

Potential custom nodes:

```text
SourceReference
TweetReference
Callout
ArticleSection
```

For example, a source reference should be able to carry:

```ts
{
  tweetIds: string[]
}
```

This allows the article to maintain traceability back to the Collection.

Do not turn these into academic citation components.

They are Sonara research references.

---

## 12. AI Inline Editing

Recreate the Stitch interaction where text is selected and:

```text
ASK SONARA
──────────────
Improve phrasing
Use Collection Sources
```

Expand this into a proper contextual AI menu.

Actions:

- Improve phrasing
- Rewrite
- Expand
- Shorten
- Simplify
- Change tone
- Continue
- Use Collection Sources
- Ask Sonara

When the user selects text and chooses an AI action:

```text
Selected Text
      ↓
Sonara AI request
      ↓
Collection context if required
      ↓
Result
      ↓
Insert/replace in Tiptap
```

Do not navigate the user away from the editor.

---

## 13. Document-Level AI

The AI Tools button in the editor toolbar should open a proper Sonara command menu.

Support actions such as:

- Generate Outline
- Generate Article
- Generate Introduction
- Generate Section
- Generate Conclusion
- Improve Structure
- Improve Writing
- Summarize
- Suggest Title
- Suggest Subtitle
- Find Weak Sections
- Use Collection Sources

These should interact with the Tiptap document rather than simply producing text in a separate chatbot.

---

## 14. Article Outline

The right sidebar should contain:

```text
Outline | Review
```

### Outline

Automatically derive the outline from document headings.

Example:

```text
Introduction

Beyond the Single Prompt

The Rise of AI Agents

Why Context Matters

The Future of Agentic Work
```

Allow:

- click to navigate
- add section
- reorder section
- rename section
- delete section

Use dnd-kit where drag/reordering is required.

Do not maintain a completely separate outline state if the Tiptap document can serve as the source of truth.

The document headings should drive the outline.

---

## 15. Review Panel

The Review tab should support editorial suggestions.

Examples:

```text
AI SUGGESTIONS

⚠ Unsupported Claim

The claim about "40% reduction"
needs stronger support from your
Source Collection.

[Find Source]
```

Future-compatible actions:

- Accept
- Reject
- Review
- Find Source

Do not build fake review data as though the backend already supports it.

If review APIs do not exist yet, create the UI architecture and clearly isolate mock/demo state from production API state.

Do not contaminate production data models with temporary mock data.

---

## 16. Source Traceability

The Article must be able to indicate that content originated from the Collection.

For example:

```text
...workflow orchestration.

[ 3 sources ]
```

Clicking the indicator should show the related Tweets.

This should connect:

```text
Article content
      ↓
Tweet references
      ↓
Tweets
      ↓
Source Collection
```

This is one of the most important differentiating features of Sonara.

---

## 17. Article Metadata

Show subtle document information:

```text
By Sonara Editor
Draft
1,842 Words
8 min read
24 Sources
```

Use real calculated values where possible.

Do not hardcode the Stitch values.

Word count should derive from the actual document.

Reading time should derive from actual content.

Source count should derive from the actual Collection/project relationship.

---

## 18. Autosave

Implement real autosave.

Use:

```text
Tiptap update
      ↓
Debounce
      ↓
Save mutation
      ↓
TanStack Query
      ↓
Backend
```

Show:

```text
Saving...
Saved just now
```

Do not save on every keystroke.

Avoid unnecessary API requests.

Handle save failures gracefully.

---

## 19. Focus Mode

Implement the focus mode shown conceptually in the editorial suite.

When enabled:

- hide global dashboard navigation
- minimize source panel
- minimize right sidebar
- maximize editor
- keep essential editor controls

Allow the user to return to normal workspace mode.

---

## 20. Preview Component

The third Stitch screen is **Article Preview**.

This must be implemented as an actual reusable component/state, not another unrelated page.

Create something conceptually like:

```tsx
<ArticlePreview
  project={project}
  document={document}
  sources={sources}
/>
```

The preview must render the same underlying Article document used by the editor.

Do NOT create a second hardcoded article representation.

The architecture should be:

```text
Tiptap Document
       ↓
Article Renderer
       ↓
Editor Mode
       OR
Preview Mode
```

This prevents the preview and editor from drifting apart.

---

## 21. Article Preview Design

Match the third Stitch screen's editorial feel:

- centered article
- premium typography
- generous reading width
- title
- subtitle
- author
- date
- reading time
- word count
- article content
- images
- captions
- quotes
- sections
- source references

The preview should feel like the **finished published article**, not another dashboard.

---

## 22. Important: Remove Podcast-Specific Content

The Stitch preview contains:

```text
Audio Generation Complete
```

Do NOT implement this in Article Preview.

That belongs to the Podcast/AI Studio experience.

Article preview should instead contain Article-specific elements.

For example:

```text
Sources & References
```

or Collection-derived source references.

The project-type architecture must prevent Podcast UI from leaking into Article UI.

---

## 23. Preview Actions

Provide:

- Back to Editor
- Export
- Publish

Depending on the existing backend capabilities, connect these to the appropriate APIs.

Do not implement fake publishing.

---

## 24. Shared Project Component Architecture

Structure the implementation around reusable components.

Suggested conceptual structure:

```text
components/projects/
│
├── ProjectPageShell
├── ProjectHeader
├── ProjectStatus
├── ProjectSourceCollection
│
├── article/
│   ├── ArticleProject
│   ├── ArticleGenerationConfig
│   ├── ArticleGenerationState
│   ├── ArticleEditor
│   ├── ArticleEditorToolbar
│   ├── ArticleOutline
│   ├── ArticleReview
│   ├── ArticleSources
│   ├── ArticleAICommands
│   ├── ArticlePreview
│   └── ArticleSourceReference
│
├── thread/
│   └── ThreadProject
│
├── newsletter/
│   └── NewsletterProject
│
├── social-post/
│   └── SocialPostProject
│
└── custom/
    └── CustomProject
```

Adapt this to the existing project's actual folder conventions rather than blindly creating this exact structure.

---

## 25. Conditional Project Rendering

Create a single source of truth for Project types.

Do not scatter string comparisons throughout the application.

Prefer something like:

```ts
export const PROJECT_TYPES = {
  ARTICLE: "article",
  THREAD: "thread",
  NEWSLETTER: "newsletter",
  SOCIAL_POST: "social_post",
  CUSTOM: "custom",
  PODCAST: "podcast",
} as const;
```

Then:

```text
Podcast
   ↓
AI Studio

Everything else
   ↓
Project Workspace
   ↓
Type-specific renderer
```

This should be enforced at the routing/component level.

---

## 26. Preview Should Also Be Type-Aware

Do not assume all Projects have an Article preview.

Create a type-aware preview architecture:

```text
Project Preview
      │
      ├── ArticlePreview
      ├── ThreadPreview
      ├── NewsletterPreview
      ├── SocialPostPreview
      └── CustomPreview
```

Podcast continues to use AI Studio.

This is important because the final outputs have fundamentally different structures.

---

## 27. Design System

Use the existing Sonara design system.

Do not introduce new arbitrary colors.

Maintain:

- existing Sonara surface tokens
- existing primary/lavender tokens
- existing typography
- dark/light mode
- existing spacing scale
- existing radius conventions
- existing shadows
- existing button styles
- existing shadcn components

Reuse existing components whenever they already exist.

Before creating a new component:

**search the existing codebase for an equivalent component.**

Avoid duplicated implementations.

---

## 28. Do Not Blindly Copy Stitch

The screenshots are the visual target.

However:

**existing Sonara architecture is the implementation source of truth.**

If Stitch conflicts with:

- existing API contracts
- existing component architecture
- existing routing
- existing design tokens
- existing Project/Collection model
- existing authentication
- existing state management

follow the existing Sonara architecture.

Adapt the visual design to the codebase.

Do not rewrite working systems just to reproduce a screenshot.

---

## 29. Responsive Design

The desktop screenshot is the primary reference.

Also implement:

### Tablet

- collapsible Source Collection
- collapsible Outline/Review
- editor remains primary

### Mobile

- single-column editor
- source collection becomes a drawer/sheet
- outline becomes a drawer/sheet
- toolbar becomes horizontally scrollable/grouped
- preview becomes a full reading experience

Do not simply shrink the desktop layout.

---

## 30. Accessibility

Ensure:

- keyboard navigation
- visible focus states
- semantic buttons
- accessible dialogs
- accessible dropdowns
- accessible tooltips
- appropriate ARIA labels
- editor keyboard shortcuts
- sufficient contrast in both themes

---

## 31. Error / Empty / Loading States

Implement real states for:

### No Collection

```text
No Source Collection

Connect a collection before generating an
article from curated knowledge.

[Select Collection]
```

### Empty Article

```text
Create an article from your collection.

[Generate from Collection]

or

[Start Writing Manually]
```

### Generating

Show generation progress.

### Saving

Show autosave state.

### Save Failed

Provide retry.

### Collection unavailable

Do not crash the editor.

---

## 32. Do Not Fake Backend Behavior

Use existing APIs and types.

If an API required by the design does not exist yet:

1. Identify the missing API.
2. Keep the UI abstraction ready for it.
3. Do not hardcode fake production data.
4. Do not silently create a completely different data model.

Document any missing backend contract clearly.

---

## 33. Final Acceptance Criteria

The implementation is complete when:

### Project Architecture

- One dynamic Project workspace exists.
- Project type determines the rendered workspace.
- Podcast is routed to AI Studio.
- Article, Thread, Newsletter, Social Post and Custom have isolated renderers.
- Shared Project shell is reused.

### Article

- Generation config works through real form state.
- Generation is tied to the Project's Collection.
- Collection Tweets are the AI source context.
- Article uses Tiptap.
- Editor is a full editorial suite.
- Inline AI actions are supported architecturally.
- Source references can be represented.
- Outline is derived from document structure.
- Review panel exists.
- Autosave is implemented.
- Focus mode exists.

### Preview

- Preview is a real reusable component.
- Preview uses the same article document as the editor.
- Preview is type-aware.
- Article preview contains no Podcast/audio-specific UI.
- Preview supports real project data.
- Publish/export actions use existing APIs where available.

### Engineering

- Existing Sonara patterns are reused.
- No unnecessary dependencies are introduced.
- TypeScript remains strict.
- Components are modular.
- No duplicated project architecture.
- No hardcoded Stitch content.
- No breaking changes to existing dashboard functionality.
- Dark/light mode works.
- Responsive behavior works.

---

## Most Important Product Principle

The implementation should make this relationship obvious:

```text
             COLLECTION
        "My curated knowledge"
                  │
                  │
                  ▼
            AI RESEARCH
       "Sonara understands it"
                  │
                  ▼
             PROJECT
       "I create something from it"
                  │
                  ▼
              OUTPUT
       "My finished creative work"
```

For Articles specifically:

```text
Collection
   ↓
Tweets
   ↓
AI Research / Generation
   ↓
Tiptap Editorial Suite
   ↓
Article
   ↓
Article Preview
   ↓
Publish / Output
```

The **Collection is the source foundation**, the **Tiptap editor is the creative workspace**, and the **Preview is the final presentation layer**.

Build the implementation around those three concepts rather than treating the Stitch screens as three unrelated pages.
