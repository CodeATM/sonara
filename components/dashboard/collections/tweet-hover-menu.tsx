"use client";

import React, { useState } from "react";
import { ExternalLink, Star, Archive, Tag, FolderMinus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { TagPickerContent } from "@/components/dashboard/library/tag-picker";
import { useWorkspaceStore } from "@/components/providers/workspace-store";
import { TweetItem } from "@/lib/mock-dashboard-data";

export interface TweetHoverMenuProps {
  tweet: TweetItem;
}

/**
 * Floating glass action pill rendered on hover over a TweetRow or TweetCard
 * inside the Collection Detail Page. Mirrors the visual pattern used by
 * TweetCard's hover console (bg-background/90 backdrop-blur border
 * border-border/20 rounded-full).
 *
 * Five actions:
 *   1. View Original    — opens tweet on twitter.com in a new tab
 *   2. Favorite         — toggleFavorite
 *   3. Archive          — toggleArchive
 *   4. Manage Tags      — TagPickerContent popover
 *   5. Remove from Collection — moveTweetToCollection(id, null)
 */
export function TweetHoverMenu({ tweet }: TweetHoverMenuProps) {
  const { toggleFavorite, toggleArchive, moveTweetToCollection, addTweetTags } =
    useWorkspaceStore();

  const [isTagPopoverOpen, setIsTagPopoverOpen] = useState(false);

  const tweetUrl = `https://twitter.com/i/web/status/${tweet.id}`;

  return (
    <div
      className="flex items-center gap-1 bg-background/90 backdrop-blur border border-border/20 rounded-full px-2 py-1 shadow-md"
      role="toolbar"
      aria-label="Tweet actions"
    >
      {/* View Original */}
      <Button
        size="icon"
        variant="ghost"
        asChild
        className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted p-0"
      >
        <a
          href={tweetUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View original tweet"
        >
          <ExternalLink className="h-4 w-4" />
        </a>
      </Button>

      {/* Favorite */}
      <Button
        size="icon"
        variant="ghost"
        onClick={() => toggleFavorite(tweet.id)}
        aria-label={tweet.isFavorite ? "Remove from favorites" : "Add to favorites"}
        className={`h-8 w-8 rounded-full p-0 transition-colors ${
          tweet.isFavorite
            ? "text-warning hover:text-warning/80 hover:bg-warning/10"
            : "text-muted-foreground hover:text-foreground hover:bg-muted"
        }`}
      >
        <Star
          className={`h-4 w-4 ${tweet.isFavorite ? "fill-current" : ""}`}
        />
      </Button>

      {/* Archive */}
      <Button
        size="icon"
        variant="ghost"
        onClick={() => toggleArchive(tweet.id)}
        aria-label={tweet.isArchived ? "Unarchive tweet" : "Archive tweet"}
        className={`h-8 w-8 rounded-full p-0 transition-colors ${
          tweet.isArchived
            ? "text-primary bg-primary/10 hover:bg-primary/15"
            : "text-muted-foreground hover:text-foreground hover:bg-muted"
        }`}
      >
        <Archive className="h-4 w-4" />
      </Button>

      {/* Manage Tags */}
      <Popover open={isTagPopoverOpen} onOpenChange={setIsTagPopoverOpen}>
        <PopoverTrigger asChild>
          <Button
            size="icon"
            variant="ghost"
            aria-label="Manage tags"
            className="h-8 w-8 rounded-full p-0 text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            <Tag className="h-4 w-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent side="top" className="w-64 p-3">
          <TagPickerContent
            appliedTags={tweet.tags}
            onApply={(names) => {
              addTweetTags(tweet.id, names);
              setIsTagPopoverOpen(false);
            }}
            onCancel={() => setIsTagPopoverOpen(false)}
          />
        </PopoverContent>
      </Popover>

      {/* Remove from Collection */}
      <Button
        size="icon"
        variant="ghost"
        onClick={() => moveTweetToCollection(tweet.id, null)}
        aria-label="Remove from collection"
        className="h-8 w-8 rounded-full p-0 text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10"
      >
        <FolderMinus className="h-4 w-4" />
      </Button>
    </div>
  );
}
