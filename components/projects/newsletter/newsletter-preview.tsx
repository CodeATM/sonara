"use client";

import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { NewsletterDraft, NewsletterResource } from "@/types/newsletter";
import type { Project } from "@/types/projects";
import { NewsletterEmailRenderer } from "./newsletter-email-renderer";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Monitor, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";

type ViewMode = "desktop" | "mobile";

interface NewsletterPreviewProps {
  project: Project;
  /** The live draft (drives the preview; falls back to the row's content). */
  draft: NewsletterDraft;
  /** The current newsletter row — supplies the sender name + live metadata. */
  newsletter?: NewsletterResource | null;
  onBackToEditor: () => void;
}

export function NewsletterPreview({
  project,
  draft,
  newsletter,
  onBackToEditor,
}: NewsletterPreviewProps) {
  const [viewMode, setViewMode] = React.useState<ViewMode>("desktop");

  const senderName = newsletter?.config?.senderName?.trim() || project.name;
  const subjectLine = draft.subjectLine || newsletter?.subjectLine || "(No subject)";
  const previewText = draft.previewText || "";

  // Render React Email → HTML string on the client
  const emailHtml = React.useMemo(() => {
    try {
      return renderToStaticMarkup(
        React.createElement(NewsletterEmailRenderer, {
          draft,
          senderName,
        })
      );
    } catch {
      return "<p>Preview unavailable.</p>";
    }
  }, [draft, senderName]);

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-background">
      {/* Header */}
      <div className="h-14 border-b border-border/40 flex items-center justify-between px-6 shrink-0 bg-background/95 backdrop-blur">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={onBackToEditor} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Back to editor
          </Button>
          <div className="h-4 w-px bg-border/30" />
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
            Email Preview Canvas
          </span>
        </div>

        {/* View toggle */}
        <div className="flex items-center gap-1 border border-border/30 rounded-lg p-0.5 bg-secondary/20">
          {(["desktop", "mobile"] as const).map((mode) => {
            const Icon = mode === "desktop" ? Monitor : Smartphone;
            return (
              <Button
                key={mode}
                size="sm"
                variant="ghost"
                onClick={() => setViewMode(mode)}
                className={cn(
                  "h-7 px-2.5 gap-1.5 text-xs rounded-md transition-colors cursor-pointer",
                  viewMode === mode
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Email canvas */}
      <div className="flex-1 overflow-y-auto bg-secondary/10 flex justify-center py-10 px-4">
        {/* Simulated email client chrome */}
        <div className={cn(
          "flex flex-col rounded-2xl border border-border/30 overflow-hidden bg-[#f6f6f6] shadow-lg transition-all duration-300",
          viewMode === "desktop" ? "w-full max-w-2xl" : "w-full max-w-[400px]"
        )}>
          {/* Fake email client top bar */}
          <div className="bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-2 shrink-0">
            <div className="flex gap-1.5">
              <div className="h-3 w-3 rounded-full bg-red-400" />
              <div className="h-3 w-3 rounded-full bg-yellow-400" />
              <div className="h-3 w-3 rounded-full bg-green-400" />
            </div>
            <div className="flex-1 text-center">
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">
                Email Preview Canvas
              </span>
            </div>
          </div>

          {/* Email metadata bar */}
          <div className="bg-white border-b border-gray-100 px-5 py-3 space-y-1 shrink-0">
            <div className="flex items-baseline gap-2">
              <span className="text-[10px] font-bold text-gray-400 uppercase w-16 shrink-0">From</span>
              <span className="text-xs text-gray-700 font-semibold">{senderName}</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-[10px] font-bold text-gray-400 uppercase w-16 shrink-0">Subject</span>
              <span className="text-xs text-gray-900 font-bold truncate">{subjectLine}</span>
            </div>
            {previewText && (
              <div className="flex items-baseline gap-2">
                <span className="text-[10px] font-bold text-gray-400 uppercase w-16 shrink-0">Preview</span>
                <span className="text-xs text-gray-500 truncate">{previewText}</span>
              </div>
            )}
          </div>

          {/* Rendered email body */}
          <div
            className="bg-[#f6f6f6]"
            dangerouslySetInnerHTML={{ __html: emailHtml }}
          />
        </div>
      </div>
    </div>
  );
}