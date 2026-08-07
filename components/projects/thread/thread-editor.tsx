"use client";

import * as React from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import type { Project } from "@/types/projects";
import type { Collection } from "@/types/collections";
import type { Tweet } from "@/types/tweets";
import type { ThreadPost } from "@/types/thread";
import { createPost } from "@/types/thread";
import { ThreadPostCard } from "./thread-post-card";
import { ThreadSourcePanel } from "./thread-source-panel";
import { ThreadStructurePanel } from "./thread-structure-panel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sparkles,
  Save,
  Eye,
  Plus,
  ChevronDown,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface ThreadEditorProps {
  project: Project;
  collection?: Collection;
  tweets: Tweet[];
  onPreviewToggle: () => void;
}

export function ThreadEditor({
  project,
  collection,
  tweets,
  onPreviewToggle,
}: ThreadEditorProps) {
  const [posts, setPosts] = React.useState<ThreadPost[]>([
    createPost(0),
    createPost(1),
  ]);
  const [selectedPostId, setSelectedPostId] = React.useState<string>(posts[0].id);
  const [activeTab, setActiveTab] = React.useState<"structure" | "review">("structure");
  const [isSaving, setIsSaving] = React.useState(false);
  const [saveTime, setSaveTime] = React.useState("Saved just now");
  const [focusMode, setFocusMode] = React.useState(false);

  const postRefs = React.useRef<Record<string, HTMLDivElement | null>>({});
  const autosaveTimeout = React.useRef<NodeJS.Timeout | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const triggerAutosave = () => {
    setIsSaving(true);
    if (autosaveTimeout.current) clearTimeout(autosaveTimeout.current);
    autosaveTimeout.current = setTimeout(() => {
      setIsSaving(false);
      setSaveTime(`Saved at ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`);
    }, 1500);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setPosts((prev) => {
      const oldIndex = prev.findIndex((p) => p.id === active.id);
      const newIndex = prev.findIndex((p) => p.id === over.id);
      return arrayMove(prev, oldIndex, newIndex).map((p, i) => ({ ...p, order: i }));
    });
    triggerAutosave();
  };

  const updatePost = (id: string, content: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, content, characterCount: content.length } : p
      )
    );
    triggerAutosave();
  };

  const deletePost = (id: string) => {
    if (posts.length <= 1) {
      toast.error("A thread needs at least one post.");
      return;
    }
    setPosts((prev) => prev.filter((p) => p.id !== id).map((p, i) => ({ ...p, order: i })));
  };

  const duplicatePost = (id: string) => {
    const idx = posts.findIndex((p) => p.id === id);
    if (idx === -1) return;
    const original = posts[idx];
    const copy: ThreadPost = { ...original, id: crypto.randomUUID(), order: idx + 1 };
    const next = [...posts];
    next.splice(idx + 1, 0, copy);
    setPosts(next.map((p, i) => ({ ...p, order: i })));
    triggerAutosave();
  };

  const insertPost = (afterId: string, before = false) => {
    const idx = posts.findIndex((p) => p.id === afterId);
    if (idx === -1) return;
    const insertAt = before ? idx : idx + 1;
    const np = createPost(insertAt);
    const next = [...posts];
    next.splice(insertAt, 0, np);
    setPosts(next.map((p, i) => ({ ...p, order: i })));
    setSelectedPostId(np.id);
  };

  const addPostAtEnd = () => {
    const np = createPost(posts.length);
    setPosts((prev) => [...prev, np]);
    setSelectedPostId(np.id);
  };

  const handleInsertSource = (tweet: Tweet) => {
    const selected = posts.find((p) => p.id === selectedPostId);
    if (!selected) return;
    const quote = `"${tweet.text}" — @${tweet.authorHandle}`;
    updatePost(selectedPostId, selected.content ? `${selected.content}\n\n${quote}` : quote);
    toast.success("Source inserted into selected post.");
  };

  const handleAiAction = (action: string, postId?: string) => {
    toast.info(postId ? `AI: ${action} on post ${posts.findIndex((p) => p.id === postId) + 1}` : `AI: ${action} on full thread`);
  };

  const navigateToPost = (index: number) => {
    const post = posts[index];
    if (!post) return;
    setSelectedPostId(post.id);
    const el = postRefs.current[post.id];
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const totalChars = posts.reduce((sum, p) => sum + p.content.length, 0);

  return (
    <div
      className={cn(
        "flex flex-col w-full bg-background",
        focusMode ? "fixed inset-0 z-50" : "h-[calc(100vh-4rem)]"
      )}
    >
      {/* Header */}
      <div className="h-14 border-b border-border/40 flex items-center justify-between px-4 md:px-6 shrink-0 bg-background/95 backdrop-blur z-10">
        <div className="flex items-center gap-3">
          <div>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Thread Project</span>
            <h2 className="font-bold text-sm text-foreground truncate max-w-[220px]">{project.name}</h2>
          </div>
          <Badge variant="outline" className="text-[10px] bg-secondary/30 border-border/40 px-2 py-0.5">
            Draft
          </Badge>
          <Separator orientation="vertical" className="h-5" />
          <span className="text-xs text-muted-foreground">
            {posts.length} posts &bull; {totalChars} chars
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Save indicator */}
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground bg-secondary/15 border border-border/10 px-2.5 py-1 rounded-lg">
            <Save className={cn("h-3.5 w-3.5", isSaving ? "text-primary animate-spin" : "text-success")} />
            <span>{isSaving ? "Saving..." : saveTime}</span>
          </div>

          {/* Thread-level AI */}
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
            <DropdownMenuContent align="end" className="w-52 font-sans">
              <DropdownMenuItem className="text-xs" onClick={() => handleAiAction("generate_thread")}>
                Generate Thread from Collection
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-xs" onClick={() => handleAiAction("improve_hook")}>
                Improve Hook
              </DropdownMenuItem>
              <DropdownMenuItem className="text-xs" onClick={() => handleAiAction("improve_structure")}>
                Improve Structure
              </DropdownMenuItem>
              <DropdownMenuItem className="text-xs" onClick={() => handleAiAction("improve_thread")}>
                Improve Thread
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-xs" onClick={() => handleAiAction("cta")}>
                Generate CTA
              </DropdownMenuItem>
              <DropdownMenuItem className="text-xs" onClick={() => handleAiAction("use_sources")}>
                Use Collection Sources
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="outline"
            size="sm"
            className="h-8 w-8 p-0 border-border/40 text-muted-foreground hover:text-foreground"
            onClick={() => setFocusMode(!focusMode)}
          >
            {focusMode ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>

          <Button
            size="sm"
            onClick={onPreviewToggle}
            className="h-8 font-semibold text-xs bg-primary text-primary-foreground hover:bg-primary/95 gap-1.5"
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </Button>
        </div>
      </div>

      {/* Body: three panels */}
      <div className="flex flex-1 min-h-0">
        {/* Left: source panel */}
        {!focusMode && (
          <ThreadSourcePanel
            collection={collection}
            tweets={tweets}
            onInsertSource={handleInsertSource}
          />
        )}

        {/* Center: thread canvas */}
        <div className="flex-1 min-w-0 overflow-y-auto bg-background">
          <div className="max-w-2xl mx-auto py-8 px-4 space-y-4">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext items={posts.map((p) => p.id)} strategy={verticalListSortingStrategy}>
                {posts.map((post, index) => (
                  <div
                    key={post.id}
                    ref={(el) => { postRefs.current[post.id] = el; }}
                  >
                    <ThreadPostCard
                      post={post}
                      index={index}
                      totalPosts={posts.length}
                      isSelected={selectedPostId === post.id}
                      tweets={tweets}
                      onSelect={() => setSelectedPostId(post.id)}
                      onChange={(content) => updatePost(post.id, content)}
                      onDelete={() => deletePost(post.id)}
                      onDuplicate={() => duplicatePost(post.id)}
                      onInsertAfter={() => insertPost(post.id, false)}
                      onInsertBefore={() => insertPost(post.id, true)}
                      onAiAction={handleAiAction}
                      onLinkSource={() => {}}
                    />
                  </div>
                ))}
              </SortableContext>
            </DndContext>

            {/* Add post button */}
            <button
              onClick={addPostAtEnd}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl border border-dashed border-border/30 text-muted-foreground/50 hover:border-border/60 hover:text-muted-foreground transition-all duration-150 text-xs font-semibold cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add post
            </button>
          </div>
        </div>

        {/* Right: structure panel */}
        {!focusMode && (
          <ThreadStructurePanel
            posts={posts}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onNavigateToPost={navigateToPost}
            onAiAction={handleAiAction}
          />
        )}
      </div>
    </div>
  );
}
