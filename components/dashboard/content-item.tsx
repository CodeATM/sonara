"use client";

import * as React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { TweetItem } from "@/lib/mock-dashboard-data";
import { TweetDetailDialog } from "@/components/dashboard/library/tweet-detail-dialog";

export interface ContentItemProps {
  tweet: TweetItem;
}

export function ContentItem({ tweet }: ContentItemProps) {
  // Get initials for Avatar Fallback
  const initials = tweet.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const [isDetailOpen, setIsDetailOpen] = React.useState(false);

  const handleClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest("button") || target.closest("a") || target.closest("input")) {
      return;
    }
    setIsDetailOpen(true);
  };

  return (
    <>
    <div
      onClick={handleClick}
      className="group flex gap-4 rounded-xl border border-border/20 bg-card p-4 transition-all duration-200 hover:border-border/60 hover:bg-secondary/10 cursor-pointer"
    >
      {/* User Avatar */}
      <Avatar className="h-10 w-10 shrink-0 border border-border/20">
        {tweet.avatarUrl && (
          <AvatarImage src={tweet.avatarUrl} alt={tweet.name} className="object-cover" />
        )}
        <AvatarFallback className="bg-secondary text-secondary-foreground font-semibold text-sm">
          {initials}
        </AvatarFallback>
      </Avatar>

      {/* Tweet Details */}
      <div className="flex-1 min-w-0 space-y-1.5">
        
        {/* Top meta row */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-foreground truncate">
              {tweet.name}
            </span>
            <span className="text-xs text-muted-foreground truncate">
              @{tweet.handle}
            </span>
            <Badge
              variant="secondary"
              className="text-[10px] bg-secondary/60 hover:bg-secondary/80 text-muted-foreground border-0 px-2 py-0.5 rounded-sm"
            >
              {tweet.collection}
            </Badge>
          </div>
          
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>{tweet.timeAgo}</span>
            <span>&bull;</span>
            {/* Custom SVG logo for X (Twitter) */}
            <svg
              viewBox="0 0 24 24"
              width="10"
              height="10"
              fill="currentColor"
              className="text-muted-foreground/60 group-hover:text-foreground transition-colors"
            >
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </div>
        </div>

        {/* Tweet content */}
        <p className="text-sm text-muted-foreground leading-relaxed font-normal break-words pr-2 line-clamp-3">
          {tweet.content}
        </p>

      </div>
    </div>

    <TweetDetailDialog
      tweet={tweet}
      open={isDetailOpen}
      onOpenChange={setIsDetailOpen}
    />
    </>
  );
}
