"use client";

import * as React from "react";
import type { Project } from "@/types/projects";
import type { Collection } from "@/types/collections";
import type { Tweet } from "@/types/tweets";
import type { ArticleDraft } from "@/types/articles";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ArrowLeft, Share2, Globe, ExternalLink, Database } from "lucide-react";
import { draftToHtml } from "@/lib/article/convert";

export interface ArticlePreviewProps {
  project: Project;
  collection?: Collection;
  tweets: Tweet[];
  /** The canonical draft — the preview renders the sanitized projection of it. */
  draft: ArticleDraft;
  onBackToEditor: () => void;
}

interface Citation {
  id: string;
  title: string;
  source: string;
  url: string | null;
}

/** Resolve every source reference in the draft against the collection's tweets. */
function resolveCitations(draft: ArticleDraft, tweets: Tweet[]): Citation[] {
  const ids = new Set<string>();
  for (const section of draft.sections) {
    for (const block of section.blocks) {
      for (const id of block.sourceIds ?? []) ids.add(id);
      if (block.sourceId) ids.add(block.sourceId);
    }
  }

  const byId = new Map<string, Tweet>();
  const byPublicId = new Map<string, Tweet>();
  for (const tweet of tweets) {
    byId.set(tweet.id, tweet);
    byPublicId.set(tweet.publicId, tweet);
  }

  const citations: Citation[] = [];
  let ordinal = 1;
  for (const id of ids) {
    const tweet = byId.get(id) ?? byPublicId.get(id);
    if (!tweet) continue;
    citations.push({
      id: String(ordinal++),
      title: tweet.authorName,
      source: `@${tweet.authorHandle} — ${tweet.text}`,
      url: tweet.sourceUrl || null,
    });
  }
  return citations;
}

/** Word count across the whole draft (title + summary + all sections). */
function draftWordCount(draft: ArticleDraft): number {
  const text = [draft.title, draft.subtitle ?? "", draft.summary ?? ""]
    .concat(
      draft.sections.flatMap((section) => [
        section.heading,
        ...section.blocks.flatMap((block) => [
          block.text ?? "",
          ...(block.items ?? []),
        ]),
      ])
    )
    .join(" ")
    .trim();
  return text ? text.split(/\s+/).filter(Boolean).length : 0;
}

/**
 * The editor renders inline source-reference nodes as badge chips (its
 * NodeView). Static HTML has no NodeView, so render the same badge markup so
 * the preview is pixel-identical to the editor.
 */
function renderSourceBadges(html: string): string {
  return html.replace(
    /<span data-type="source-reference" data-tweet-ids="[^"]*" data-count="(\d+)"><\/span>/g,
    (_match, count: string) => {
      const n = Number(count || 1);
      return `<span class="source-badge" data-type="source-reference">[ ${n} source${n === 1 ? "" : "s"} ]</span>`;
    }
  );
}

export function ArticlePreview({
  project,
  tweets,
  draft,
  onBackToEditor,
}: ArticlePreviewProps) {
  const previewHtml = React.useMemo(() => renderSourceBadges(draftToHtml(draft)), [draft]);
  const citations = React.useMemo(() => resolveCitations(draft, tweets), [draft, tweets]);

  const wordCount = draftWordCount(draft);
  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <div className="dark w-full min-h-screen bg-[#0d0d0e] text-[#f4f4f5] flex flex-col font-sans select-text">

      {/* Top Preview Control Header */}
      <header className="h-16 border-b border-border/10 flex items-center justify-between px-4 md:px-8 shrink-0 bg-[#0d0d0e]/80 backdrop-blur sticky top-0 z-15 font-sans select-none">

        {/* Back Button */}
        <Button
          onClick={onBackToEditor}
          variant="ghost"
          size="sm"
          className="h-9 text-xs font-semibold hover:bg-secondary/40 text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer rounded-lg border border-border/10"
        >
          <ArrowLeft className="h-4 w-4" />
          Edit Article
        </Button>

        {/* Preview Status Pill */}
        <div className="hidden md:flex flex-col items-center">
          <span className="text-[10px] font-bold bg-primary/15 text-primary border border-primary/25 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            Preview Mode
          </span>
          <span className="text-[10px] text-muted-foreground mt-1.5 font-semibold">
            {readTime} min read &bull; {wordCount} Words &bull; {citations.length} Sources
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="h-9 font-semibold text-xs border border-border/10 text-foreground hover:bg-secondary/40 cursor-pointer rounded-lg gap-1.5"
          >
            <Share2 className="h-3.5 w-3.5" />
            Export
          </Button>
          <Button
            size="sm"
            className="h-9 font-semibold text-xs bg-primary text-primary-foreground hover:bg-primary/95 rounded-lg gap-1.5 cursor-pointer shadow-sm shadow-primary/20"
          >
            <Globe className="h-3.5 w-3.5" />
            Publish
          </Button>
        </div>
      </header>

      {/* Main Preview Container */}
      <main className="flex-1 overflow-y-auto py-16 px-6 flex flex-col items-center bg-[#0d0d0e]">
        <article className="max-w-2xl w-full space-y-8">

          {/* Header Info — title/summary live in the article body below so the
              preview shows exactly the same formatting as the editor. */}
          <div className="space-y-6 text-center select-none font-sans">
            <span className="text-[10px] font-extrabold text-primary uppercase tracking-widest block">Featured Editorial</span>

            {/* Author Block */}
            <div className="flex items-center justify-center gap-3">
              <Avatar className="h-9 w-9 border border-border/20 shrink-0">
                <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold font-sans">
                  SE
                </AvatarFallback>
              </Avatar>
              <div className="text-left leading-none font-sans">
                <p className="font-bold text-xs text-foreground">Sonara Editor</p>
                <span className="text-[10px] text-muted-foreground mt-1 block">
                  Drafted from {project.collection?.name ?? "source collection"}
                </span>
              </div>
            </div>
          </div>

          {/* Rendered content — the exact editor HTML, styled by .article-body */}
          <div
            className="article-body max-w-none pt-6 select-text"
            dangerouslySetInnerHTML={{ __html: previewHtml }}
          />

          {/* Footnotes / Sources Citation */}
          <section className="border-t border-border/10 pt-10 mt-16 space-y-5 font-sans select-none">
            <h4 className="text-xs font-bold text-foreground flex items-center gap-2 uppercase tracking-wider">
              <Database className="h-4 w-4 text-primary shrink-0" />
              Citations & Sources
            </h4>

            {citations.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No tweet sources are referenced in this draft yet. Insert sources from the collection to build the citation list.
              </p>
            ) : (
              <div className="space-y-3">
                {citations.map((cite) => (
                  <div key={cite.id} className="text-xs text-muted-foreground flex items-baseline gap-2 pb-2.5 border-b border-border/5">
                    <span className="font-bold text-primary shrink-0">{cite.id}.</span>
                    <div className="flex-1 min-w-0">
                      <span className="font-semibold text-foreground">{cite.title}</span>
                      <span className="block text-[11px] leading-relaxed mt-0.5 line-clamp-2">{cite.source}</span>
                    </div>
                    {cite.url ? (
                      <a
                        href={cite.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] text-primary hover:text-primary/80 font-bold flex items-center gap-0.5 cursor-pointer shrink-0"
                      >
                        View Source
                        <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    ) : (
                      <span className="text-[10px] font-bold text-muted-foreground/50 shrink-0">Saved Tweet</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

        </article>
      </main>

    </div>
  );
}
