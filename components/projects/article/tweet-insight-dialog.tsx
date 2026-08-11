"use client";

import * as React from "react";
import type { Tweet } from "@/types/tweets";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  Heart,
  MessageCircle,
  Repeat2,
  Share,
  ArrowUpRight,
  Plus,
  Bookmark,
  Link2,
  Tag,
  Newspaper,
} from "lucide-react";

export interface TweetInsightDialogProps {
  tweet: Tweet | null;
  collectionName?: string | null;
  onClose: () => void;
  onInsert: (tweet: Tweet) => void;
}

/** Twitter-style compact number formatting (1.2K / 3.4M). */
function formatCount(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "0";
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(value);
}

function formatFullDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Polished tweet-insight modal for the article editor.
 *
 * Presents a captured tweet exactly like a readable card: author identity,
 * full text, tags, a threaded indicator, and engagement metrics (retweets,
 * likes, replies). PiP ("Picture-in-Picture") mode is intentionally deferred —
 * an in-page floating variant can be layered on without changing this surface.
 */
export function TweetInsightDialog({
  tweet,
  collectionName,
  onClose,
  onInsert,
}: TweetInsightDialogProps) {
  const open = Boolean(tweet);
  const initials = (tweet?.authorName ?? "?")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Dialog open={open} onOpenChange={(value) => !value && onClose()}>
      <DialogContent className="max-w-lg bg-card border-border/80 p-0 gap-0 overflow-hidden font-sans">
        {tweet && (
          <>
            <DialogHeader className="p-6 pb-4">
              <DialogTitle className="flex items-center gap-3 text-left">
                <Avatar className="h-11 w-11 border border-border/20 shrink-0">
                  {tweet.authorAvatarUrl && (
                    <AvatarImage src={tweet.authorAvatarUrl} alt={tweet.authorName} className="object-cover" />
                  )}
                  <AvatarFallback className="bg-secondary text-foreground text-xs font-semibold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 leading-tight">
                  <h4 className="font-bold text-sm text-foreground truncate">{tweet.authorName}</h4>
                  <span className="text-xs text-muted-foreground block">@{tweet.authorHandle}</span>
                </div>
              </DialogTitle>
              <DialogDescription className="text-[11px] text-muted-foreground leading-relaxed">
                Captured from {collectionName ?? "your source collection"} on{" "}
                {formatFullDate(tweet.createdAt || tweet.savedAt)}.
              </DialogDescription>
            </DialogHeader>

            {/* Tweet body */}
            <div className="px-6">
              <p className="text-[13.5px] text-foreground leading-relaxed whitespace-pre-wrap select-text">
                {tweet.text}
              </p>
            </div>

            {/* Threaded indicator */}
            {tweet.isThread && (
              <div className="px-6 pt-4 flex items-start gap-2 text-[11px] text-muted-foreground">
                <Newspaper className="h-3.5 w-3.5 mt-0.5 text-primary/70 shrink-0" />
                <p className="leading-relaxed">
                  Part of a larger thread — review the surrounding posts before citing it as a standalone source.
                </p>
              </div>
            )}

            {/* Tags */}
            {tweet.tags && tweet.tags.length > 0 && (
              <div className="px-6 pt-4 flex flex-wrap gap-1.5 items-center">
                <Tag className="h-3 w-3 text-muted-foreground/50 mr-0.5" />
                {tweet.tags.map((tag) => (
                  <Badge key={tag.id} variant="secondary" className="text-[10px] font-semibold">
                    #{tag.name.toLowerCase().replace(/\s+/g, "_")}
                  </Badge>
                ))}
              </div>
            )}

            {/* Engagement metrics */}
            <div className="mx-6 mt-5 flex items-center gap-5 px-4 py-3 border-y border-border/10 text-xs font-semibold text-muted-foreground select-none">
              <span className="flex items-center gap-1.5 text-destructive/80">
                <Heart className="h-3.5 w-3.5" />
                {formatCount(tweet.metricsLikes)}
                <span className="text-muted-foreground font-medium hidden sm:inline">Likes</span>
              </span>
              <span className="flex items-center gap-1.5 text-success/80">
                <Repeat2 className="h-3.5 w-3.5" />
                {formatCount(tweet.metricsRetweets)}
                <span className="text-muted-foreground font-medium hidden sm:inline">Retweets</span>
              </span>
              <span className="flex items-center gap-1.5 text-primary/80">
                <MessageCircle className="h-3.5 w-3.5" />
                {formatCount(tweet.metricsReplies)}
                <span className="text-muted-foreground font-medium hidden sm:inline">Replies</span>
              </span>
              <span className="ml-auto hidden sm:flex items-center gap-1.5 text-muted-foreground/70">
                <Share className="h-3.5 w-3.5" />
                Quote
              </span>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between p-6 pt-4">
              <div className="flex items-center gap-2">
                {tweet.sourceUrl && (
                  <Button asChild variant="outline" size="sm" className="h-9 font-semibold text-xs border-border/60">
                    <a href={tweet.sourceUrl} target="_blank" rel="noopener noreferrer" className="gap-1">
                      View on X
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    if (navigator.clipboard) {
                      void navigator.clipboard.writeText(tweet.sourceUrl || tweet.text);
                    }
                    onClose();
                  }}
                  className="h-9 font-semibold text-xs text-muted-foreground hover:bg-secondary/40 rounded-lg gap-1 cursor-pointer"
                  title="Copy tweet link"
                >
                  <Link2 className="h-3 w-3" />
                  Copy
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={onClose}
                  className="h-9 font-semibold text-xs text-muted-foreground hover:bg-secondary/40 rounded-lg gap-1 cursor-pointer"
                >
                  <Bookmark className="h-3 w-3" />
                  Keep Saved
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    onInsert(tweet);
                    onClose();
                  }}
                  className="h-9 font-semibold text-xs bg-primary text-primary-foreground hover:bg-primary/95 rounded-lg gap-1.5 cursor-pointer shadow-sm shadow-primary/10"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Insert Reference
                </Button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}