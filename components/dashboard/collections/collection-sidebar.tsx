"use client";

import React, { useMemo } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Users, Tag, History } from "lucide-react";
import type { CollectionItem, TweetItem } from "@/lib/mock-dashboard-data";
import { getUniqueAuthors, getPopularTags } from "@/lib/collection-detail-utils";

interface CollectionSidebarProps {
  collection: CollectionItem;
  tweets: TweetItem[];
}

function initialsFor(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function CollectionSidebar({ collection, tweets }: CollectionSidebarProps) {
  const contributors = useMemo(() => getUniqueAuthors(tweets), [tweets]);
  const popularTags = useMemo(() => getPopularTags(tweets).slice(0, 8), [tweets]);

  return (
    <aside className="hidden lg:block sticky top-6 space-y-6 w-full" aria-label="Collection details">
      {/* Summary — placeholder until the backend exposes an AI summary */}
      <section className="space-y-2" aria-label="Summary">
        <h3 className="flex items-center gap-1.5 text-xs font-semibold text-foreground uppercase tracking-wider">
          <Sparkles className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
          Summary
        </h3>
        <p className="text-xs leading-relaxed text-muted-foreground">
          AI summary will appear here after tweets are curated.
        </p>
      </section>

      {/* Contributors — derived from the collection's tweets */}
      <section className="space-y-2" aria-label="Contributors">
        <h3 className="flex items-center gap-1.5 text-xs font-semibold text-foreground uppercase tracking-wider">
          <Users className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
          Contributors
        </h3>
        {contributors.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Contributors will appear once tweets are added.
          </p>
        ) : (
          <div className="space-y-1.5">
            {contributors.map((author) => (
              <div key={author.handle} className="flex items-center gap-2 min-w-0">
                <Avatar className="h-6 w-6 border border-border/15 shrink-0">
                  {author.avatarUrl && (
                    <AvatarImage src={author.avatarUrl} alt={author.name} className="object-cover" />
                  )}
                  <AvatarFallback className="bg-secondary text-secondary-foreground font-semibold text-[8px]">
                    {initialsFor(author.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 leading-tight">
                  <div className="text-xs text-foreground truncate">{author.name}</div>
                  <div className="text-[10px] text-muted-foreground truncate">@{author.handle}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Popular tags — derived from the collection's tweets */}
      <section className="space-y-2" aria-label="Popular tags">
        <h3 className="flex items-center gap-1.5 text-xs font-semibold text-foreground uppercase tracking-wider">
          <Tag className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
          Popular Tags
        </h3>
        {popularTags.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Tags will appear once tweets are added.
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {popularTags.map(({ tag, count }) => (
              <Badge
                key={tag}
                variant="outline"
                className="px-2 py-0.5 text-[10px] font-medium text-muted-foreground border-border/30 bg-secondary/20 rounded-full"
              >
                #{tag.toLowerCase()} · {count}
              </Badge>
            ))}
          </div>
        )}
      </section>

      {/* Recent activity — placeholder until the backend tracks activity */}
      <section className="space-y-2" aria-label="Recent activity">
        <h3 className="flex items-center gap-1.5 text-xs font-semibold text-foreground uppercase tracking-wider">
          <History className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
          Recent Activity
        </h3>
        <p className="text-xs text-muted-foreground">
          Recent activity will appear here as you work on {collection.name}.
        </p>
      </section>
    </aside>
  );
}
