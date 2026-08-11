"use client";

import * as React from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";

import type { Project } from "@/types/projects";
import type { PodcastScript, PodcastScriptResource } from "@/types/podcast-scripts";

import { PodcastDialogueExtension } from "./podcast-dialogue";
import { PodcastReviewPanel } from "./podcast-review";
import { EditorShell } from "@/components/projects/editor-shell";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { scriptToHtml, htmlToScript, emptyScript } from "@/lib/podcast/convert";
import { usePodcastAutosave } from "@/hooks/use-podcast-autosave";
import {
  MessageSquarePlus,
  Bold,
  Italic,
  Undo2,
  Redo2,
  Clock,
  Database,
  User,
} from "lucide-react";

export interface PodcastScriptEditorProps {
  project: Project;
  /** Current script row — the canonical script lives here (autosave + conflict reload). */
  script: PodcastScriptResource;
  /** Called on every edit with the latest canonical script (drives preview). */
  onScriptChange?: (script: PodcastScript) => void;
  focusMode: boolean;
  onFocusModeChange: (focused: boolean) => void;
  onPreviewToggle: () => void;
}

export function PodcastScriptEditor({
  project,
  script,
  onScriptChange,
  focusMode,
  onFocusModeChange,
  onPreviewToggle,
}: PodcastScriptEditorProps) {
  // The canonical script is the single source of truth; Tiptap edits an HTML
  // projection of it.
  const canonicalScript = React.useMemo(
    () => script.content ?? emptyScript(script.config ?? undefined, script.title ?? project.name),
    [script.content, script.config, script.title, project.name],
  );
  const latestScriptRef = React.useRef<PodcastScript>(canonicalScript);
  const onScriptChangeRef = React.useRef(onScriptChange);
  onScriptChangeRef.current = onScriptChange;

  const { state: autosaveState, markDirty, saveNow } = usePodcastAutosave({
    projectId: project.publicId,
    script,
    getContent: () => latestScriptRef.current,
  });

  const hosts = canonicalScript.hosts.map((host) => ({
    id: host.id,
    name: host.name,
    role: host.role,
    personality: host.personality,
    speakingStyle: host.speakingStyle,
  }));

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Placeholder.configure({
        placeholder: "Write what the host says...",
      }),
      PodcastDialogueExtension.configure({ hosts }),
    ],
    content: scriptToHtml(canonicalScript),
    onUpdate: ({ editor }) => {
      const next = htmlToScript(editor.getHTML(), latestScriptRef.current);
      latestScriptRef.current = next;
      onScriptChangeRef.current?.(next);
      markDirty();
    },
    editorProps: {
      attributes: {
        class: "prose prose-sm dark:prose-invert focus:outline-none max-w-none text-foreground leading-relaxed py-6 select-text",
      },
    },
  });

  // 409 `PODCAST_SCRIPT_VERSION_CONFLICT` → reload editor from the freshest
  // canonical script once a NEWER documentVersion lands.
  const conflictVersionRef = React.useRef<number | null>(null);
  React.useEffect(() => {
    if (autosaveState.kind !== "conflict") {
      conflictVersionRef.current = null;
      return;
    }
    if (conflictVersionRef.current === null) {
      conflictVersionRef.current = script.documentVersion;
      return;
    }
    if (script.documentVersion === conflictVersionRef.current) return;
    if (!editor || !script.content) return;

    const fresh = script.content;
    editor.commands.setContent(scriptToHtml(fresh));
    latestScriptRef.current = fresh;
    onScriptChangeRef.current?.(fresh);
    conflictVersionRef.current = script.documentVersion;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autosaveState.kind, script.documentVersion, script.content]);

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

  const stats = React.useMemo(() => {
    const wordCount = latestScriptRef.current.wordCount;
    const minutes = latestScriptRef.current.durationEstimate.minutes;
    let sourceCount = 0;
    for (const segment of latestScriptRef.current.segments) {
      for (const line of segment.dialogue) sourceCount += line.sourceIds?.length ?? 0;
    }
    return { wordCount, minutes, sourceCount };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latestScriptRef.current]);

  const addDialogueLine = () => {
    if (!editor) return;
    const defaultSpeaker = canonicalScript.hosts[0]?.id ?? "";
    editor.chain().focus().setPodcastDialogue({ speakerId: defaultSpeaker }).run();
  };

  return (
    <EditorShell
      eyebrow="Podcast Project"
      projectName={project.name}
      badge="Episode Script"
      saveStatus={saveStatus}
      onSave={saveNow}
      saveLabel="Save"
      focusMode={focusMode}
      onFocusModeChange={onFocusModeChange}
      onPreviewToggle={onPreviewToggle}
      toolbar={
        <div className="flex items-center gap-0.5 px-3 py-1.5 flex-wrap bg-card/10 select-none overflow-x-auto">
          <Button variant="ghost" size="sm" type="button" onClick={() => editor?.chain().focus().undo().run()} className="h-7 w-7 p-0 rounded cursor-pointer shrink-0 text-muted-foreground hover:text-foreground hover:bg-secondary/40">
            <Undo2 className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="sm" type="button" onClick={() => editor?.chain().focus().redo().run()} className="h-7 w-7 p-0 rounded cursor-pointer shrink-0 text-muted-foreground hover:text-foreground hover:bg-secondary/40">
            <Redo2 className="h-3.5 w-3.5" />
          </Button>
          <div className="h-5 w-px bg-border/30 mx-0.5 shrink-0" />
          <Button variant="ghost" size="sm" type="button" onClick={() => editor?.chain().focus().toggleBold().run()} className={cn("h-7 w-7 p-0 rounded cursor-pointer shrink-0", editor?.isActive("bold") ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-foreground hover:bg-secondary/40")}>
            <Bold className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="sm" type="button" onClick={() => editor?.chain().focus().toggleItalic().run()} className={cn("h-7 w-7 p-0 rounded cursor-pointer shrink-0", editor?.isActive("italic") ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-foreground hover:bg-secondary/40")}>
            <Italic className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="sm" type="button" onClick={() => editor?.chain().focus().toggleUnderline().run()} className={cn("h-7 w-7 p-0 rounded cursor-pointer shrink-0", editor?.isActive("underline") ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-foreground hover:bg-secondary/40")}>
            <span className="text-xs font-bold">U</span>
          </Button>
          <div className="h-5 w-px bg-border/30 mx-0.5 shrink-0" />
          <Button onClick={addDialogueLine} size="sm" type="button" className="h-7 font-semibold text-xs rounded-lg border-border/40 hover:bg-secondary/45 bg-transparent text-primary hover:text-primary gap-1.5 cursor-pointer shrink-0">
            <MessageSquarePlus className="h-3.5 w-3.5" />
            New Line
          </Button>
        </div>
      }
      center={
        <div className="max-w-2xl w-full flex-1 flex flex-col px-6 md:px-12 py-8">
          {/* Metadata line */}
          <div className="flex items-center gap-4 text-xs font-semibold text-muted-foreground border-b border-border/10 pb-4 mb-4 select-none">
            <span className="flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-muted-foreground/60" />
              {canonicalScript.hosts.length > 0 ? `${canonicalScript.hosts.length} Hosts` : "No hosts"}
            </span>
            <span>&bull;</span>
            <span className="flex items-center gap-1.5">
              <MessageSquarePlus className="h-3.5 w-3.5 text-muted-foreground/60" />
              {canonicalScript.segments.reduce((sum, s) => sum + s.dialogue.length, 0)} Lines
            </span>
            <span>&bull;</span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-muted-foreground/60" />
              {stats.minutes} min
            </span>
            <span>&bull;</span>
            <span className="flex items-center gap-1.5">
              <Database className="h-3.5 w-3.5 text-muted-foreground/60" />
              {stats.sourceCount} Sources
            </span>
          </div>

          <EditorContent editor={editor} className="flex-1 w-full min-h-[50vh]" />
        </div>
      }
      tabs={[
        {
          id: "quality",
          label: "Quality",
          content: <PodcastReviewPanel script={script} onValidated={() => markDirty()} />,
        },
      ]}
    />
  );
}
