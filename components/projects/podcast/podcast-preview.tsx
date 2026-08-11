"use client";

import * as React from "react";
import type { Project } from "@/types/projects";
import type { PodcastScript } from "@/types/podcast-scripts";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Share2, Globe, Database, Mic2 } from "lucide-react";
import { renderPodcastPreview } from "@/lib/podcast/render";

export interface PodcastPreviewProps {
  project: Project;
  /** The canonical script — the preview renders the sanitized projection of it. */
  script: PodcastScript;
  onBackToEditor: () => void;
}

export function PodcastPreview({ project, script, onBackToEditor }: PodcastPreviewProps) {
  const preview = React.useMemo(() => renderPodcastPreview(script), [script]);
  const wordCount = preview.wordCount;
  const durationMinutes = preview.durationMinutes;
  const sourceCount = preview.sourceCount;

  return (
    <div className="w-full h-[calc(100vh-4rem)] bg-[#0d0d0e] text-[#f4f4f5] flex flex-col font-sans select-text">
      {/* Top Preview Control Header */}
      <header className="h-16 border-b border-border/10 flex items-center justify-between px-4 md:px-8 shrink-0 bg-[#0d0d0e]/80 backdrop-blur sticky top-0 z-15 select-none">
        <Button
          onClick={onBackToEditor}
          variant="ghost"
          size="sm"
          className="h-9 text-xs font-semibold hover:bg-secondary/40 text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer rounded-lg border border-border/10"
        >
          <ArrowLeft className="h-4 w-4" />
          Edit Script
        </Button>

        <div className="hidden md:flex flex-col items-center">
          <span className="text-[10px] font-bold bg-primary/15 text-primary border border-primary/25 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            Episode Preview
          </span>
          <span className="text-[10px] text-muted-foreground mt-1.5 font-semibold">
            ~{durationMinutes} min &bull; {wordCount} Words &bull; {sourceCount} Sources
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" className="h-9 font-semibold text-xs border border-border/10 text-foreground hover:bg-secondary/40 cursor-pointer rounded-lg gap-1.5">
            <Share2 className="h-3.5 w-3.5" />
            Export
          </Button>
          <Button size="sm" className="h-9 font-semibold text-xs bg-primary text-primary-foreground hover:bg-primary/95 rounded-lg gap-1.5 cursor-pointer shadow-sm shadow-primary/20">
            <Globe className="h-3.5 w-3.5" />
            Publish
          </Button>
        </div>
      </header>

      {/* Main Preview Container */}
      <main className="flex-1 overflow-y-auto py-16 px-6 flex flex-col items-center bg-[#0d0d0e]">
        <div className="max-w-3xl w-full space-y-8">
          <div className="space-y-6 text-center select-none">
            <span className="text-[10px] font-extrabold text-primary uppercase tracking-widest block">
              Podcast Episode
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground leading-tight">
              {script.title || project.name || "Untitled Episode"}
            </h1>
            {script.description && (
              <p className="text-sm text-muted-foreground max-w-xl mx-auto leading-relaxed">
                {script.description}
              </p>
            )}

            <div className="flex items-center justify-center gap-3">
              <span className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground">
                <Mic2 className="h-3.5 w-3.5 text-primary" />
                {script.hosts.map((h) => h.name).join(", ") || "No hosts configured"}
              </span>
            </div>
          </div>

          {/* Host roster */}
          <div className="flex flex-wrap justify-center gap-2 select-none">
            {script.hosts.map((host) => (
              <div
                key={host.id}
                className="flex items-center gap-2 border border-border/10 bg-secondary/10 rounded-full px-3 py-1.5"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span className="text-xs font-bold text-foreground">{host.name}</span>
                <span className="text-[10px] text-muted-foreground">{host.role}</span>
              </div>
            ))}
          </div>

          {/* Rendered content */}
          <div
            className="prose prose-purple dark:prose-invert max-w-none text-[#e4e4e7] leading-relaxed space-y-4 select-text"
            dangerouslySetInnerHTML={{ __html: preview.html }}
          />
          <style>{`
            .hosts { display: flex; gap: 0.75rem; flex-wrap: wrap; margin: 0.5rem 0 1.25rem; }
            .host { display: flex; flex-direction: column; border: 1px solid hsl(var(--border) / 0.1);
              background: hsl(var(--secondary) / 0.1); border-radius: 0.5rem; padding: 0.4rem 0.75rem; }
            .host-name { font-size: 0.75rem; font-weight: 700; }
            .host-role { font-size: 0.625rem; color: hsl(var(--muted-foreground)); }
            .episode-description { font-size: 0.875rem; color: hsl(var(--muted-foreground));
              font-style: italic; }
            .segment-heading { font-size: 1rem; font-weight: 800; text-transform: uppercase;
              letter-spacing: 0.05em; color: hsl(var(--primary)); margin-top: 1.75rem !important;
              border-top: 1px solid hsl(var(--border) / 0.1); padding-top: 1.25rem; }
            .dialogue { display: flex; flex-direction: column; gap: 0.75rem; }
            .line { display: flex; gap: 0.875rem; align-items: flex-start; }
            .speaker { flex-shrink: 0; width: 7rem; font-size: 0.75rem; font-weight: 800;
              color: hsl(var(--primary)); text-align: right; }
            .speech { font-size: 0.875rem; line-height: 1.6; }
            .source-badge { display: inline-flex; align-items: center; margin: 0 0.25rem;
              padding: 0.125rem 0.375rem; font-size: 0.625rem; font-weight: 700;
              color: hsl(var(--primary)); background: hsl(var(--primary) / 0.1);
              border: 1px solid hsl(var(--primary) / 0.2); border-radius: 0.25rem;
              white-space: nowrap; vertical-align: middle; }
          `}</style>

          {/* Sources citation footer */}
          <section className="border-t border-border/10 pt-8 mt-12 space-y-4 select-none">
            <h4 className="text-xs font-bold text-foreground flex items-center gap-2 uppercase tracking-wider">
              <Database className="h-4 w-4 text-primary shrink-0" />
              Cited Sources
            </h4>
            <div className="space-y-2">
              {(() => {
                const seen = new Set<string>();
                const refs: string[] = [];
                for (const segment of script.segments) {
                  for (const line of segment.dialogue) {
                    for (const id of line.sourceIds ?? []) {
                      if (!seen.has(id)) {
                        seen.add(id);
                        refs.push(id);
                      }
                    }
                  }
                }
                return refs.length > 0
                  ? refs.map((id) => (
                      <div key={id} className="text-xs text-muted-foreground flex items-baseline gap-2 pb-2 border-b border-border/5">
                        <span className="font-bold text-primary shrink-0">{refs.indexOf(id) + 1}.</span>
                        <span className="font-mono">{id}</span>
                      </div>
                    ))
                  : (
                      <p className="text-xs text-muted-foreground">
                        No source references in this episode.
                      </p>
                    );
              })()}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
