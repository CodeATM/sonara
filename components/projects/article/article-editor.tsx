"use client";

import * as React from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Highlight from "@tiptap/extension-highlight";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import TextStyle from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";

import type { Project } from "@/types/projects";
import type { Collection } from "@/types/collections";
import type { Tweet } from "@/types/tweets";

import { ArticleEditorToolbar } from "./article-editor-toolbar";
import { ArticleSources } from "./article-sources";
import { ArticleOutline } from "./article-outline";
import { ArticleReview } from "./article-review";
import { SourceReferenceExtension } from "./article-source-ref";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Sparkles,
  Eye,
  Maximize2,
  Minimize2,
  Save,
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
  initialContent: string;
  onContentChange: (content: string) => void;
  focusMode: boolean;
  onFocusModeChange: (focused: boolean) => void;
  onPreviewToggle: () => void;
}

export function ArticleEditor({
  project,
  collection,
  tweets,
  initialContent,
  onContentChange,
  focusMode,
  onFocusModeChange,
  onPreviewToggle,
}: ArticleEditorProps) {
  const [activeTab, setActiveTab] = React.useState<"outline" | "review">("outline");
  const [isSaving, setIsSaving] = React.useState<boolean>(false);
  const [saveTime, setSaveTime] = React.useState<string>("Saved just now");
  const [isAiToolsOpen, setIsAiToolsOpen] = React.useState<boolean>(false);
  const [aiCustomInput, setAiCustomInput] = React.useState<string>("");

  // Floating ASK SONARA selection popover state
  const [selectionMenu, setSelectionMenu] = React.useState<{
    show: boolean;
    x: number;
    y: number;
    text: string;
  }>({ show: false, x: 0, y: 0, text: "" });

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
    content: initialContent,
    onUpdate: ({ editor }) => {
      onContentChange(editor.getHTML());
      triggerAutosave();
    },
    editorProps: {
      attributes: {
        class:
          "prose prose-sm dark:prose-invert focus:outline-none max-w-none text-foreground leading-relaxed py-6 select-text",
      },
    },
  });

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

  // Debounced autosave
  const autosaveTimeout = React.useRef<NodeJS.Timeout | null>(null);
  const triggerAutosave = () => {
    setIsSaving(true);
    if (autosaveTimeout.current) clearTimeout(autosaveTimeout.current);
    autosaveTimeout.current = setTimeout(() => {
      setIsSaving(false);
      const now = new Date();
      setSaveTime(
        `Saved at ${now.toLocaleTimeString(undefined, {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })}`
      );
    }, 1500);
  };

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
    <div
      className={cn(
        "flex flex-col w-full bg-background transition-all duration-300",
        focusMode ? "fixed inset-0 z-50" : "h-[calc(100vh-4rem)]"
      )}
    >
      {/* Editor Header Bar */}
      <div className="h-14 border-b border-border/40 flex items-center justify-between px-4 md:px-8 shrink-0 bg-background/95 backdrop-blur z-20">
        <div className="flex items-center gap-3">
          <div className="flex flex-col text-left">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider leading-none">Article Project</span>
            <span className="font-bold text-sm text-foreground mt-1 truncate max-w-[200px] sm:max-w-xs">{project.name}</span>
          </div>
          <Badge variant="outline" className="text-[10px] bg-secondary/30 border-border/40 px-2 py-0.5 rounded-sm shrink-0">
            Draft
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground bg-secondary/15 border border-border/10 px-2.5 py-1 rounded-lg">
            <Save className={cn("h-3.5 w-3.5", isSaving ? "text-primary animate-spin" : "text-success")} />
            <span>{isSaving ? "Saving..." : saveTime}</span>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => onFocusModeChange(!focusMode)}
            className="h-9 w-9 p-0 hover:bg-secondary/40 border-border/40 rounded-lg cursor-pointer text-muted-foreground hover:text-foreground shrink-0"
            title={focusMode ? "Exit Focus Mode" : "Enter Focus Mode"}
          >
            {focusMode ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>

          <Button
            onClick={onPreviewToggle}
            size="sm"
            className="h-9 font-semibold text-xs bg-primary text-primary-foreground hover:bg-primary/95 rounded-lg gap-1.5 cursor-pointer shadow-sm shadow-primary/10"
          >
            <Eye className="h-3.5 w-3.5" />
            Preview Mode
          </Button>
        </div>
      </div>

      {/* Sticky Toolbar */}
      <div className="sticky top-0 z-10 shrink-0 border-b border-border/40 bg-background/98 backdrop-blur">
        <ArticleEditorToolbar editor={editor} onOpenAiTools={() => setIsAiToolsOpen(true)} />
      </div>

      {/* Main workspace — fills remaining height, panels scroll independently */}
      <div className="flex flex-1 min-h-0 w-full">

        {/* Left: Sources sidebar */}
        {!focusMode && (
          <div className="h-full overflow-y-auto border-r border-border/40 shrink-0">
            <ArticleSources
              collection={collection}
              tweets={tweets}
              onInsertSource={handleInsertSource}
            />
          </div>
        )}

        {/* Center: Editor canvas — scrolls independently */}
        <div className="flex-1 min-w-0 overflow-y-auto px-6 md:px-12 py-8 flex flex-col items-center bg-background select-text">
          <div className="max-w-2xl w-full flex-1 flex flex-col">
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
        </div>

        {/* Right: Outline / Review sidebar — scrolls independently */}
        {!focusMode && (
          <aside className="w-72 border-l border-border/40 bg-card/15 flex flex-col h-full shrink-0 select-none">
            {/* Tabs */}
            <div className="flex border-b border-border/10 p-2 bg-secondary/10 shrink-0">
              <button
                onClick={() => setActiveTab("outline")}
                className={cn(
                  "flex-1 py-1.5 text-xs font-bold text-center rounded-md transition-all cursor-pointer",
                  activeTab === "outline" ? "bg-card text-foreground border border-border/20 shadow-2xs" : "text-muted-foreground hover:text-foreground"
                )}
              >
                Outline
              </button>
              <button
                onClick={() => setActiveTab("review")}
                className={cn(
                  "flex-1 py-1.5 text-xs font-bold text-center rounded-md transition-all cursor-pointer",
                  activeTab === "review" ? "bg-card text-foreground border border-border/20 shadow-2xs" : "text-muted-foreground hover:text-foreground"
                )}
              >
                Review
              </button>
            </div>

            {/* Scrollable tab content */}
            <div className="flex-1 overflow-y-auto">
              {activeTab === "outline" ? (
                <ArticleOutline headings={headings} onNavigate={handleNavigateToHeading} />
              ) : (
                <ArticleReview />
              )}
            </div>
          </aside>
        )}
      </div>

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

    </div>
  );
}
