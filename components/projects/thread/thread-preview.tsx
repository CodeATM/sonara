"use client";

import * as React from "react";
import type { ThreadPost } from "@/types/thread";
import type { Project } from "@/types/projects";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Twitter, User } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

interface ThreadPreviewProps {
  project: Project;
  posts: ThreadPost[];
  onBack: () => void;
}

export function ThreadPreview({ posts, onBack }: ThreadPreviewProps) {
  const { user: currentUser } = useAuth();
  const byline = currentUser?.name?.trim() || "Sonara Editor";
  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-background">
      {/* Header */}
      <div className="h-14 border-b border-border/40 flex items-center justify-between px-6 shrink-0 bg-background/95 backdrop-blur">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Back to editor
          </Button>
          <span className="text-xs text-muted-foreground/60">Thread Preview</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">{posts.length} posts</span>
        </div>
      </div>

      {/* Preview canvas */}
      <div className="flex-1 overflow-y-auto bg-secondary/10 flex justify-center py-10">
        <div className="w-full max-w-lg space-y-1">
          {posts.map((post, index) => (
            <div key={post.id} className="flex gap-3 px-4 py-3">
              {/* Avatar + thread line */}
              <div className="flex flex-col items-center gap-0">
                <div className="h-10 w-10 rounded-full bg-primary/20 border-2 border-primary/30 flex items-center justify-center shrink-0">
                  <User className="h-5 w-5 text-primary" />
                </div>
                {index < posts.length - 1 && (
                  <div className="w-0.5 flex-1 bg-border/40 mt-1 min-h-[24px]" />
                )}
              </div>

              {/* Post content */}
              <div className="flex-1 pb-2 min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="font-bold text-sm text-foreground">{byline}</span>
                  <span className="text-xs text-muted-foreground ml-auto">
                    {String(index + 1).padStart(2, "0")}/{String(posts.length).padStart(2, "0")}
                  </span>
                </div>

                {post.content.trim() ? (
                  <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                    {post.content}
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground/40 italic">Empty post...</p>
                )}

                {/* Engagement metrics preview */}
                <div className="flex items-center gap-5 mt-3 text-muted-foreground/50">
                  <span className="text-xs flex items-center gap-1">
                    <Twitter className="h-3.5 w-3.5" />
                    Reply
                  </span>
                  <span className="text-xs">Repost</span>
                  <span className="text-xs">Like</span>
                  <span className="text-xs">Bookmark</span>
                </div>
              </div>
            </div>
          ))}

          {posts.length === 0 && (
            <div className="text-center py-20 text-muted-foreground text-sm">
              No posts yet. Go back and add some content.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
