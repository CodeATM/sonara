"use client";

import * as React from "react";
import type { Project } from "@/types/projects";
import type { Collection } from "@/types/collections";
import type { Tweet } from "@/types/tweets";
import type { NewsletterDocument, NewsletterEditionMeta, NewsletterBlock } from "@/types/newsletter";
import { createBlock } from "@/types/newsletter";
import { NewsletterSourcePanel } from "./newsletter-source-panel";
import { NewsletterBlockEditor } from "./newsletter-block-editor";
import { NewsletterEditionPanel } from "./newsletter-edition-panel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Save,
  Eye,
  Sparkles,
  Send,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const DEFAULT_DOCUMENT: NewsletterDocument = {
  title: "",
  blocks: [],
};

const DEFAULT_META: NewsletterEditionMeta = {
  subjectLine: "",
  previewText: "",
  senderName: "",
  senderEmail: "",
  audienceId: null,
};

interface NewsletterEditorProps {
  project: Project;
  collection?: Collection;
  tweets: Tweet[];
  onPreviewToggle: () => void;
  document: NewsletterDocument;
  meta: NewsletterEditionMeta;
  onDocumentChange: (doc: NewsletterDocument) => void;
  onMetaChange: (meta: NewsletterEditionMeta) => void;
}

export function NewsletterEditor({
  project,
  collection,
  tweets,
  onPreviewToggle,
  document,
  meta,
  onDocumentChange,
  onMetaChange,
}: NewsletterEditorProps) {
  const [isSaving, setIsSaving] = React.useState(false);
  const [saveTime, setSaveTime] = React.useState("Saved just now");
  const autosaveTimeout = React.useRef<NodeJS.Timeout | null>(null);

  const triggerAutosave = () => {
    setIsSaving(true);
    if (autosaveTimeout.current) clearTimeout(autosaveTimeout.current);
    autosaveTimeout.current = setTimeout(() => {
      setIsSaving(false);
      setSaveTime(`Saved at ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`);
    }, 1500);
  };

  const handleDocumentChange = (doc: NewsletterDocument) => {
    onDocumentChange(doc);
    triggerAutosave();
  };

  const handleInsertBlock = (partial: Partial<NewsletterBlock>) => {
    const block = createBlock(partial.type ?? "source_reference", document.blocks.length);
    const merged = { ...block, ...partial } as NewsletterBlock;
    onDocumentChange({
      ...document,
      blocks: [...document.blocks, merged],
    });
    toast.success("Block inserted into newsletter.");
  };

  const handleAiAction = (action: string) => {
    toast.info(`AI: ${action}`);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] w-full bg-background">
      {/* Header */}
      <div className="h-14 border-b border-border/40 flex items-center justify-between px-4 md:px-6 shrink-0 bg-background/95 backdrop-blur z-10">
        <div className="flex items-center gap-3">
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Newsletter Project</span>
            <h2 className="font-bold text-sm text-foreground truncate max-w-[220px]">{project.name}</h2>
          </div>
          <Badge variant="outline" className="text-[10px] bg-secondary/30 border-border/40 px-2 py-0.5">
            Draft
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          {/* Autosave */}
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground bg-secondary/15 border border-border/10 px-2.5 py-1 rounded-lg">
            <Save className={cn("h-3.5 w-3.5", isSaving ? "text-primary animate-spin" : "text-success")} />
            <span>{isSaving ? "Saving..." : saveTime}</span>
          </div>

          {/* AI Tools */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-8 gap-1.5 text-xs font-semibold border-border/40 bg-transparent text-primary hover:bg-primary/5 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 fill-current animate-pulse" />
                AI Tools
                <ChevronDown className="h-3 w-3 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 font-sans">
              <DropdownMenuItem className="text-xs" onClick={() => handleAiAction("generate_newsletter")}>
                Generate from Collection
              </DropdownMenuItem>
              <DropdownMenuItem className="text-xs" onClick={() => handleAiAction("generate_outline")}>
                Generate Outline
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-xs" onClick={() => handleAiAction("suggest_subject")}>
                Suggest Subject Line
              </DropdownMenuItem>
              <DropdownMenuItem className="text-xs" onClick={() => handleAiAction("suggest_preview")}>
                Suggest Preview Text
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-xs" onClick={() => handleAiAction("improve_structure")}>
                Improve Structure
              </DropdownMenuItem>
              <DropdownMenuItem className="text-xs" onClick={() => handleAiAction("change_tone")}>
                Change Tone
              </DropdownMenuItem>
              <DropdownMenuItem className="text-xs" onClick={() => handleAiAction("generate_cta")}>
                Generate CTA
              </DropdownMenuItem>
              <DropdownMenuItem className="text-xs" onClick={() => handleAiAction("editorial_review")}>
                Editorial Review
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            size="sm"
            variant="outline"
            onClick={onPreviewToggle}
            className="h-8 gap-1.5 text-xs font-semibold border-border/40 hover:bg-secondary/40 cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </Button>

          <Button
            size="sm"
            className="h-8 font-semibold text-xs bg-primary text-primary-foreground hover:bg-primary/95 gap-1.5 cursor-pointer"
          >
            <Send className="h-3.5 w-3.5" />
            Send / Publish
          </Button>
        </div>
      </div>

      {/* Three-panel body */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Left: source collection */}
        <NewsletterSourcePanel
          collection={collection}
          tweets={tweets}
          onInsertBlock={handleInsertBlock}
        />

        {/* Center: block editor canvas */}
        <div className="flex-1 min-w-0 overflow-y-auto bg-background">
          <NewsletterBlockEditor
            document={document}
            onChange={handleDocumentChange}
            tweets={tweets}
          />
        </div>

        {/* Right: edition details + pre-flight */}
        <NewsletterEditionPanel
          document={document}
          meta={meta}
          onMetaChange={onMetaChange}
        />
      </div>
    </div>
  );
}
