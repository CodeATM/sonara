"use client";

import * as React from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Highlight from "@tiptap/extension-highlight";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";

import type { Project } from "@/types/projects";
import type { Collection } from "@/types/collections";
import type { Tweet } from "@/types/tweets";
import type { Article, ArticleDraft } from "@/types/articles";

import { ArticleEditorToolbar } from "./article-editor-toolbar";
import { ArticleSources } from "./article-sources";
import { ArticleOutline } from "./article-outline";
import { ArticleVersions } from "./article-versions";
import { SourceReferenceExtension } from "./article-source-ref";
import { EditorShell } from "@/components/projects/editor-shell";

import { Button } from "@/components/ui/button";
import { draftToHtml, emptyDraft, htmlToDraft } from "@/lib/article/convert";
import { useArticleAutosave } from "@/hooks/use-article-autosave";
import { useArticleRegeneration } from "@/hooks/use-article-regeneration";
import {
  Sparkles,
  RefreshCw,
  Command,
  FileText,
  Clock,
  Database,
  User,
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export interface ArticleEditorProps {
  project: Project;
  collection?: Collection;
  tweets: Tweet[];
  /** Current article row — the canonical draft lives here (autosave + conflict reload). */
  article: Article;
  /** Called on every edit with the latest canonical draft (drives preview). */
  onDraftChange?: (draft: ArticleDraft) => void;
  focusMode: boolean;
  onFocusModeChange: (focused: boolean) => void;
  onPreviewToggle: () => void;
}

export function ArticleEditor({
  project,
  collection,
  tweets,
  article,
  onDraftChange,
  focusMode,
  onFocusModeChange,
  onPreviewToggle,
}: ArticleEditorProps) {
  const [isAiToolsOpen, setIsAiToolsOpen] = React.useState<boolean>(false);
  const [aiCustomInput, setAiCustomInput] = React.useState<string>("");

  // Backend-owned regeneration: reuse stored plan + intent, poll the new
  // generation, then reload the editor from the freshly-materialized draft.
  const { state: regenState, article: regeneratedArticle, regenerate } =
    useArticleRegeneration(project.publicId);

  // Floating ASK SONARA selection popover state
  const [selectionMenu, setSelectionMenu] = React.useState<{
    show: boolean;
    x: number;
    y: number;
    text: string;
  }>({ show: false, x: 0, y: 0, text: "" });

  // The canonical draft is the single source of truth; Tiptap edits an HTML
  // projection of it. `latestDraftRef` holds the most recent conversion so the
  // autosave controller always persists the freshest state.
  const canonicalDraft = React.useMemo(
    () => article.content ?? emptyDraft(article.title ?? project.name),
    [article.content, article.title, project.name]
  );
  const latestDraftRef = React.useRef<ArticleDraft>(canonicalDraft);
  const onDraftChangeRef = React.useRef(onDraftChange);
  onDraftChangeRef.current = onDraftChange;

  const { state: autosaveState, markDirty, saveNow } = useArticleAutosave({
    projectId: project.publicId,
    article,
    getContent: () => latestDraftRef.current,
  });

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Highlight.configure({ multicolor: false }),
      Link.configure({ openOnClick: false }),
      Placeholder.configure({
        placeholder: "Write something brilliant... Select text to Ask Sonara.",
      }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      TextStyle,
      Color,
      Subscript,
      Superscript,
      SourceReferenceExtension,
    ],
    content: draftToHtml(canonicalDraft),
    onUpdate: ({ editor }) => {
      const draft = htmlToDraft(editor.getHTML(), latestDraftRef.current);
      latestDraftRef.current = draft;
      onDraftChangeRef.current?.(draft);
      markDirty();
    },
    editorProps: {
      attributes: {
        class:
          "article-body focus:outline-none max-w-none py-6 select-text",
      },
    },
  });

  // 409 `ARTICLE_VERSION_CONFLICT` → the hook invalidated + refetched the
  // article; once a NEWER documentVersion lands, reload the editor from the
  // freshest canonical draft so work continues from a non-conflicting baseline.
  const conflictVersionRef = React.useRef<number | null>(null);
  React.useEffect(() => {
    if (autosaveState.kind !== "conflict") {
      conflictVersionRef.current = null;
      return;
    }
    if (conflictVersionRef.current === null) {
      conflictVersionRef.current = article.documentVersion;
      return;
    }
    if (article.documentVersion === conflictVersionRef.current) return;
    if (!editor || !article.content) return;

    const fresh = article.content;
    editor.commands.setContent(draftToHtml(fresh));
    latestDraftRef.current = fresh;
    onDraftChangeRef.current?.(fresh);
    conflictVersionRef.current = article.documentVersion;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autosaveState.kind, article.documentVersion, article.content]);

  // Completed regeneration → the worker materialized a NEW draft (new
  // generationId / higher documentVersion). Reload the editor from it.
  const regenVersionRef = React.useRef<number | null>(null);
  React.useEffect(() => {
    if (regenState.kind !== "done" || !regeneratedArticle) return;
    if (regenVersionRef.current === regeneratedArticle.documentVersion) return;
    if (!editor || !regeneratedArticle.content) return;

    const fresh = regeneratedArticle.content;
    editor.commands.setContent(draftToHtml(fresh));
    latestDraftRef.current = fresh;
    onDraftChangeRef.current?.(fresh);
    regenVersionRef.current = regeneratedArticle.documentVersion;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [regenState.kind, regeneratedArticle, editor]);

  // Track text selection for floating AI menu
  React.useEffect(() => {
    if (!editor) return;

    const handleSelectionUpdate = () => {
      const { view, state } = editor;
      const { selection } = state;

      if (selection.empty) {
        setSelectionMenu((prev) => (prev.show ? { ...prev, show: false } : prev));
        return;
      }

      const text = state.doc.textBetween(selection.from, selection.to);
      if (!text.trim()) {
        setSelectionMenu((prev) => (prev.show ? { ...prev, show: false } : prev));
        return;
      }

      // Get mouse / cursor box position
      try {
        const { from } = selection;
        const startCoords = view.coordsAtPos(from);
        
        // Render popover above selection
        setSelectionMenu({
          show: true,
          x: startCoords.left,
          y: startCoords.top - 55,
          text,
        });
      } catch (err) {
        // Range exception fallback
      }
    };

    editor.on("selectionUpdate", handleSelectionUpdate);
    return () => {
      editor.off("selectionUpdate", handleSelectionUpdate);
    };
  }, [editor]);

  // Save status indicator derived from the autosave controller.
  const saveStatus = React.useMemo(() => {
    switch (autosaveState.kind) {
      case "saving":
        return { label: "Saving...", icon: "saving" } as const;
      case "dirty":
        return { label: "Unsaved changes", icon: "idle" } as const;
      case "error":
        return { label: `Save failed — ${autosaveState.message}`, icon: "error" } as const;
      case "conflict":
        return { label: "Conflict — reloaded", icon: "error" } as const;
      case "saved":
        return {
          label: `Saved at ${new Date(autosaveState.at).toLocaleTimeString(undefined, {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })}`,
          icon: "ok" as const,
        };
      default:
        return { label: "All changes saved", icon: "ok" as const };
    }
  }, [autosaveState]);

  // Word count & Read-time calculations
  const wordCount = React.useMemo(() => {
    if (!editor) return 0;
    const text = editor.getText().trim();
    if (!text) return 0;
    return text.split(/\s+/).filter(Boolean).length;
  }, [editor?.getText()]);

  const readTime = React.useMemo(() => {
    return Math.max(1, Math.ceil(wordCount / 200));
  }, [wordCount]);

  // Source references count
  const sourceCount = React.useMemo(() => {
    if (!editor) return 0;
    let count = 0;
    editor.state.doc.descendants((node) => {
      if (node.type.name === "sourceReference") {
        count += Number(node.attrs.count || 1);
      }
    });
    return count;
  }, [editor?.state.doc]);

  // Heading items parsed dynamically from the document for the Outline Sidebar
  const headings = React.useMemo(() => {
    if (!editor) return [];
    const list: { text: string; level: number; pos: number }[] = [];
    editor.state.doc.descendants((node, pos) => {
      if (node.type.name === "heading") {
        list.push({
          text: node.textContent,
          level: node.attrs.level,
          pos,
        });
      }
    });
    return list;
  }, [editor?.state.doc]);

  const handleNavigateToHeading = (pos: number) => {
    if (!editor) return;
    editor.chain().focus().setTextSelection(pos).scrollIntoView().run();
  };

  // Insert Tweet reference tag from collection sidebar
  const handleInsertSource = (tweet: Tweet) => {
    if (!editor) return;
    editor
      .chain()
      .focus()
      .setSourceReference({ tweetIds: [tweet.id], count: 1 })
      .run();
  };

  // Load a historical version's draft into the editor (View / Save as Current).
  const loadVersionDraft = (draft: ArticleDraft) => {
    if (!editor) return;
    editor.commands.setContent(draftToHtml(draft));
    latestDraftRef.current = draft;
    onDraftChangeRef.current?.(draft);
    markDirty();
  };

  const handleViewVersion = (draft: ArticleDraft) => {
    loadVersionDraft(draft);
    return;
  };

  const handleSaveVersionAsCurrent = (draft: ArticleDraft) => {
    loadVersionDraft(draft);
    // Persist immediately so the restored draft becomes the current row.
    saveNow();
  };

  // Float AI operations
  const handleFloatAiAction = (action: string) => {
    if (!editor) return;
    const { selection } = editor.state;
    const selectedText = editor.state.doc.textBetween(selection.from, selection.to);

    // Mock AI phrasing replacement
    let replacement = selectedText;
    if (action === "phrasing") {
      replacement = `Improved phrasing of: "${selectedText}" — which enhances the vocabulary and structure.`;
    } else if (action === "sources") {
      replacement = `${selectedText} [verified with AI Agents Research sources]`;
    } else if (action === "custom" && aiCustomInput.trim()) {
      replacement = `${selectedText} (AI Action: ${aiCustomInput})`;
    }

    editor.chain().focus().insertContent(replacement).run();
    setSelectionMenu({ show: false, x: 0, y: 0, text: "" });
    setAiCustomInput("");
  };

  // Document level commands
  const handleDocAiAction = (action: string) => {
    if (!editor) return;

    if (action === "title") {
      editor.chain().focus().insertContent("<h1>Suggested Article Title</h1>").run();
    } else if (action === "outline") {
      editor.chain().focus().insertContent("<h3>Suggested Outline</h3><ul><li>Introduction</li><li>Deep Dive Analysis</li><li>Key Takeaways</li></ul>").run();
    } else if (action === "summary") {
      editor.chain().focus().insertContent("<p><strong>Summary:</strong> This article details multi-agent grids and key bottleneck insights.</p>").run();
    }

    setIsAiToolsOpen(false);
  };

  return (
    <>
      <EditorShell
        eyebrow="Article Project"
        projectName={project.name}
        badge="Draft"
        headerActions={
          regenState.kind === "running" || regenState.kind === "done" ? (
            <Button
              size="sm"
              variant="outline"
              disabled
              className="h-9 font-semibold text-xs border-border/40 text-foreground rounded-lg gap-1.5 cursor-pointer shrink-0"
              title="Regenerating from stored plan + intent"
            >
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              Regenerating…
            </Button>
          ) : (
            <Button
              onClick={() => regenerate()}
              size="sm"
              variant="outline"
              className="h-9 font-semibold text-xs border-border/40 text-foreground hover:bg-secondary/40 rounded-lg gap-1.5 cursor-pointer shrink-0"
              title="Regenerate from stored plan + intent"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Regenerate
            </Button>
          )
        }
        saveStatus={{
          label: regenState.kind === "failed" ? `Regenerate failed — ${regenState.message}` : saveStatus.label,
          icon: regenState.kind === "failed" ? "error" : saveStatus.icon,
        }}
        onSave={saveNow}
        saveLabel="Save"
        focusMode={focusMode}
        onFocusModeChange={onFocusModeChange}
        onPreviewToggle={onPreviewToggle}
        toolbar={<ArticleEditorToolbar editor={editor} onOpenAiTools={() => setIsAiToolsOpen(true)} />}
        leftPanel={
          <ArticleSources
            collection={collection}
            tweets={tweets}
            onInsertSource={handleInsertSource}
          />
        }
        center={
          <div className="max-w-2xl w-full flex-1 flex flex-col px-6 md:px-12 py-8">
            {/* Metadata line */}
            <div className="flex items-center gap-4 text-xs font-semibold text-muted-foreground border-b border-border/10 pb-4 mb-4 select-none">
              <span className="flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-muted-foreground/60" />
                By Sonara Editor
              </span>
              <span>&bull;</span>
              <span className="flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-muted-foreground/60" />
                {wordCount} Words
              </span>
              <span>&bull;</span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-muted-foreground/60" />
                {readTime} min read
              </span>
              <span>&bull;</span>
              <span className="flex items-center gap-1.5">
                <Database className="h-3.5 w-3.5 text-muted-foreground/60" />
                {sourceCount} Sources
              </span>
            </div>

            <EditorContent editor={editor} className="flex-1 w-full min-h-[50vh]" />
          </div>
        }
        tabs={[
          {
            id: "overview",
            label: "Overview",
            content: (
              <ArticleOutline headings={headings} onNavigate={handleNavigateToHeading} />
            ),
          },
          {
            id: "versions",
            label: "Versions",
            content: (
              <ArticleVersions
                projectId={project.publicId}
                currentDocumentVersion={article.documentVersion}
                onViewVersion={handleViewVersion}
                onSaveAsCurrent={handleSaveVersionAsCurrent}
                onRegenerate={() => regenerate()}
                regenerating={regenState.kind === "running"}
              />
            ),
          },
        ]}
      />

      {/* Floating selection ASK SONARA Menu popover */}
      {selectionMenu.show && (
        <div
          className="fixed z-50 bg-card border border-border/80 rounded-xl shadow-lg p-2 flex flex-col gap-1 w-64 max-w-sm animate-in fade-in zoom-in-95 duration-100 select-none font-sans"
          style={{
            top: `${selectionMenu.y}px`,
            left: `${selectionMenu.x}px`,
          }}
        >
          <span className="text-[10px] font-extrabold text-primary px-2.5 py-1 border-b border-border/5 uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="h-3 w-3 fill-current animate-pulse" />
            Ask Sonara
          </span>
          <button
            onClick={() => handleFloatAiAction("phrasing")}
            className="text-left text-xs font-semibold px-2.5 py-2 hover:bg-secondary/45 text-foreground rounded-lg transition-colors cursor-pointer"
          >
            Improve phrasing
          </button>
          <button
            onClick={() => handleFloatAiAction("sources")}
            className="text-left text-xs font-semibold px-2.5 py-2 hover:bg-secondary/45 text-foreground rounded-lg transition-colors cursor-pointer"
          >
            Use Collection Sources
          </button>

          {/* Quick instructions input */}
          <div className="flex items-center gap-1.5 px-2 py-1 border-t border-border/10 mt-1">
            <Input
              value={aiCustomInput}
              onChange={(e) => setAiCustomInput(e.target.value)}
              placeholder="Rewrite selection as..."
              className="h-7 text-[11px] bg-background/50 border-border/15 focus-visible:ring-primary/45 rounded-md flex-1"
            />
            <Button
              size="sm"
              onClick={() => handleFloatAiAction("custom")}
              disabled={!aiCustomInput.trim()}
              className="h-7 text-[10px] px-2 font-bold bg-primary text-primary-foreground hover:bg-primary/95 cursor-pointer rounded-md shrink-0"
            >
              Go
            </Button>
          </div>
        </div>
      )}

      {/* Document Level AI Tools Dialog command menu */}
      {isAiToolsOpen && (
        <Dialog open={isAiToolsOpen} onOpenChange={setIsAiToolsOpen}>
          <DialogContent className="max-w-md bg-card border-border/80 p-6 select-none font-sans">
            <DialogHeader className="space-y-2">
              <DialogTitle className="flex items-center gap-2 font-bold text-foreground">
                <Command className="h-5 w-5 text-primary" />
                AI Command Palette
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Trigger document-level actions directly in the editor.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-1.5 py-3">
              {[
                { id: "title", label: "Suggest Article Title", desc: "AI reads the draft and inserts a heading." },
                { id: "outline", label: "Generate Article Outline", desc: "Suggests a structured layout hierarchy." },
                { id: "summary", label: "Summarize Draft Content", desc: "Appends a summary card to the bottom." },
              ].map((cmd) => (
                <button
                  key={cmd.id}
                  onClick={() => handleDocAiAction(cmd.id)}
                  className="w-full text-left p-3.5 hover:bg-secondary/45 text-foreground rounded-xl transition-all cursor-pointer border border-transparent hover:border-border/10 flex items-start gap-3.5 group/cmd"
                >
                  <Sparkles className="h-4.5 w-4.5 text-primary shrink-0 mt-0.5 group-hover/cmd:scale-110 transition-transform" />
                  <div>
                    <h5 className="font-bold text-xs leading-none">{cmd.label}</h5>
                    <p className="text-[10px] text-muted-foreground mt-1.5 leading-relaxed">{cmd.desc}</p>
                  </div>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-end mt-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setIsAiToolsOpen(false)}
                className="h-9 font-semibold text-xs bg-secondary text-foreground hover:bg-secondary/80 rounded-lg cursor-pointer"
              >
                Close Menu
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
