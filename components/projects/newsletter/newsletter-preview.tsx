"use client";

import * as React from "react";
import type { NewsletterDraft, NewsletterResource } from "@/types/newsletter";
import type { Project } from "@/types/projects";
import { useNewsletterPreview } from "@/hooks/use-newsletter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FileWarning, Loader2, Monitor, RefreshCw, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";

type ViewMode = "desktop" | "mobile";

/** Simulated email-client viewport widths. Toggle only changes VIEWPORT width. */
const VIEWPORT_WIDTHS: Record<ViewMode, string> = {
  desktop: "max-w-[700px]",
  mobile: "max-w-[375px]",
};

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

  const {
    data,
    mutate,
    isPending,
    isError,
    reset,
  } = useNewsletterPreview(project.publicId);

  // Server-render the LIVE draft through the shared newsletter email template.
  React.useEffect(() => {
    mutate(draft);
  }, [mutate, draft]);

  // Fresh render every time the preview reopens.
  React.useEffect(() => () => reset(), [reset]);

  const isEmpty = draft.sections.length === 0;
  const senderName = data?.senderName?.trim() || newsletter?.config?.senderName?.trim() || project.name;
  const subjectLine = data?.subjectLine?.trim() || draft.subjectLine || newsletter?.subjectLine || "(No subject)";
  const previewText = data?.previewText?.trim() || draft.previewText || "";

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

        {/* Viewport toggle — only resizes the iframe viewport, never the content */}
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
      <div className="flex-1 overflow-auto bg-secondary/10 flex justify-center py-10 px-4">
        {isEmpty ? (
          <EmptyState onBackToEditor={onBackToEditor} />
        ) : (
          <div className={cn(
            "flex flex-col rounded-2xl border border-border/30 overflow-hidden bg-[#f6f6f6] shadow-lg transition-all duration-300 w-full min-w-0",
            VIEWPORT_WIDTHS[viewMode]
          )}>
            {/* Simulated email client top bar */}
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
                <span className="text-xs text-gray-700 font-semibold truncate">{senderName}</span>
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

            {/* Rendered email: server HTML inside an isolated, sandboxed iframe */}
            <div className="flex-1 min-h-[480px] bg-[#f6f6f6]">
              {isPending ? (
                <LoadingState />
              ) : isError ? (
                <ErrorState onRetry={() => mutate(draft)} onBackToEditor={onBackToEditor} />
              ) : data ? (
                <iframe
                  title="Newsletter email preview"
                  srcDoc={data.html}
                  sandbox=""
                  className="w-full h-full bg-[#f6f6f6]"
                />
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="h-full min-h-[480px] flex flex-col items-center justify-center gap-3">
      <Loader2 className="h-6 w-6 text-muted-foreground animate-spin" />
      <span className="text-sm text-muted-foreground font-semibold">
        Rendering the email preview…
      </span>
    </div>
  );
}

interface ErrorStateProps {
  onRetry: () => void;
  onBackToEditor: () => void;
}

function ErrorState({ onRetry, onBackToEditor }: ErrorStateProps) {
  return (
    <div className="h-full min-h-[480px] flex flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center">
        <FileWarning className="h-5 w-5 text-destructive" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-foreground">Could not render the preview</p>
        <p className="text-xs text-muted-foreground max-w-xs">
          The edition could not be rendered. Try again, or return to the editor.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Button size="sm" onClick={onRetry} className="gap-1.5">
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </Button>
        <Button size="sm" variant="ghost" onClick={onBackToEditor}>
          Back to editor
        </Button>
      </div>
    </div>
  );
}

function EmptyState({ onBackToEditor }: { onBackToEditor: () => void }) {
  return (
    <div className="w-full max-w-md rounded-2xl border border-border/30 bg-background shadow-sm p-10 flex flex-col items-center gap-4 text-center">
      <div className="h-11 w-11 rounded-full bg-secondary/60 flex items-center justify-center">
        <FileWarning className="h-5 w-5 text-muted-foreground" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-foreground">Nothing to preview yet</p>
        <p className="text-xs text-muted-foreground">
          Write some content in the editor first — an email with no sections would have nothing
          to show.
        </p>
      </div>
      <Button size="sm" onClick={onBackToEditor} className="gap-1.5">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to editor
      </Button>
    </div>
  );
}