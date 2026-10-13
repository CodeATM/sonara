"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  FileDown,
  Loader2,
  FileText,
  FileType2,
  BookOpen,
  FileCode2,
  AlignLeft,
  FileJson,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { ArticleDraft } from "@/types/articles";
import type { Citation } from "@/lib/article/citations";
import { exportArticle, type ExportFormat } from "@/lib/article/export";

interface ExportOption {
  format: ExportFormat;
  label: string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
}

const EXPORT_OPTIONS: ExportOption[] = [
  { format: "docx", label: "Word", hint: ".docx", icon: FileText },
  { format: "pdf", label: "PDF", hint: ".pdf", icon: FileType2 },
  { format: "epub", label: "EPUB", hint: ".epub", icon: BookOpen },
  { format: "markdown", label: "Markdown", hint: ".md", icon: FileCode2 },
  { format: "html", label: "HTML", hint: "Standalone page", icon: FileCode2 },
  { format: "text", label: "Plain Text", hint: ".txt", icon: AlignLeft },
  { format: "json", label: "JSON", hint: "Raw content", icon: FileJson },
];

export interface ArticleExportMenuProps {
  draft: ArticleDraft;
  citations?: Citation[];
  author?: string;
  projectName?: string;
  label?: string;
  className?: string;
}

/** A single export must never leave the menu locked if it hangs. */
const EXPORT_TIMEOUT_MS = 60_000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error("Export timed out — please try again or pick another format.")),
      ms
    );
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

/**
 * "Export" dropdown. Runs the export pipeline in the browser and downloads the
 * resulting file — Word (.docx), PDF, EPUB, Markdown, HTML, plain text or JSON.
 */
export function ArticleExportMenu({
  draft,
  citations,
  author,
  projectName,
  label = "Export",
  className,
}: ArticleExportMenuProps) {
  const [busy, setBusy] = React.useState<ExportFormat | null>(null);

  const context = React.useMemo(
    () => ({ citations, author, projectName }),
    [citations, author, projectName]
  );

  const handleExport = async (format: ExportFormat, option: ExportOption) => {
    if (busy) return;
    setBusy(format);
    try {
      await withTimeout(exportArticle(draft, format, context), EXPORT_TIMEOUT_MS);
      toast.success(`Exported as ${option.label}`);
    } catch (err) {
      console.error(`Article export failed (${format}):`, err);
      toast.error(`Export failed — ${err instanceof Error ? err.message : "unknown error"}`);
    } finally {
      setBusy(null);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          type="button"
          disabled={busy !== null}
          className={cn(
            "h-9 font-semibold text-xs border border-border/10 text-foreground hover:bg-secondary/40 cursor-pointer rounded-lg gap-1.5 shrink-0",
            className
          )}
          title="Export document"
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileDown className="h-3.5 w-3.5" />}
          {label}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60 font-sans">
        <DropdownMenuLabel>Export document</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {EXPORT_OPTIONS.map((option) => (
          <DropdownMenuItem
            key={option.format}
            disabled={busy !== null}
            onClick={() => handleExport(option.format, option)}
            className="flex items-center gap-2 text-xs py-1.5"
          >
            <option.icon className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="flex-1 font-semibold">{option.label}</span>
            <span className="text-[10px] text-muted-foreground font-normal">{option.hint}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
