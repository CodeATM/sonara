"use client";

import * as React from "react";
import type { Collection } from "@/types/collections";
import type { Tweet } from "@/types/tweets";
import type { NewsletterBlock } from "@/types/newsletter";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Database, Search, Plus, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface NewsletterSourcePanelProps {
  collection?: Collection;
  tweets: Tweet[];
  onInsertBlock: (block: Partial<NewsletterBlock>) => void;
  className?: string;
}

export function NewsletterSourcePanel({
  collection,
  tweets,
  onInsertBlock,
  className,
}: NewsletterSourcePanelProps) {
  const [search, setSearch] = React.useState("");

  const allTags = React.useMemo(
    () => Array.from(new Set(tweets.flatMap((t) => t.tags.map((tg) => tg.name)))).slice(0, 8),
    [tweets]
  );

  const [activeTag, setActiveTag] = React.useState<string | null>(null);

  const filtered = React.useMemo(() => {
    let result = tweets;
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.text.toLowerCase().includes(q) ||
          t.authorName.toLowerCase().includes(q) ||
          t.authorHandle.toLowerCase().includes(q)
      );
    }
    if (activeTag) {
      result = result.filter((t) => t.tags.some((tg) => tg.name === activeTag));
    }
    return result;
  }, [tweets, search, activeTag]);

  const handleInsert = (tweet: Tweet) => {
    onInsertBlock({
      type: "source_reference",
      tweetId: tweet.id,
      authorName: tweet.authorName,
      authorHandle: tweet.authorHandle,
      text: tweet.text,
    });
  };

  return (
    <aside className={cn("w-64 border-r border-border/40 bg-card/10 flex flex-col h-full shrink-0", className)}>
      {/* Collection header */}
      <div className="p-4 border-b border-border/10">
        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-2">
          Source Collection
        </span>
        <div className="flex items-start gap-2">
          <Database className="h-4 w-4 text-primary shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1">
            <p className="font-bold text-sm text-foreground leading-snug truncate">
              {collection?.name ?? "Collection"}
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {tweets.length} Items
            </p>
          </div>
        </div>

        {/* Tag chips */}
        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {allTags.map((tag) => (
              <Badge
                key={tag}
                variant="outline"
                role="button"
                tabIndex={0}
                onClick={() => setActiveTag(activeTag === tag ? null : tag)}
                className={cn(
                  "text-[10px] px-1.5 py-0 cursor-pointer rounded-full transition-colors",
                  activeTag === tag
                    ? "bg-primary/15 text-primary border-primary/30"
                    : "text-muted-foreground border-border/30 hover:bg-secondary/40"
                )}
              >
                {tag}
              </Badge>
            ))}
            {tweets.flatMap((t) => t.tags).length > allTags.length * tweets.length && (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 text-muted-foreground border-border/20">
                +{tweets.length - allTags.length} More
              </Badge>
            )}
          </div>
        )}
      </div>

      {/* Search */}
      <div className="p-3 border-b border-border/10 shrink-0">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/50" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sources..."
            className="pl-8 h-8 text-xs bg-secondary/20 border-border/20 rounded-lg"
          />
        </div>
      </div>

      {/* Tweets */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filtered.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-10">No sources found.</p>
        ) : (
          filtered.map((tweet) => {
            const initials = tweet.authorName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
            return (
              <div
                key={tweet.id}
                className="group rounded-xl border border-border/15 bg-card p-3 space-y-2 hover:border-border/40 transition-all duration-150"
              >
                <div className="flex items-center gap-2">
                  <Avatar className="h-5 w-5 shrink-0 border border-border/20">
                    {tweet.authorAvatarUrl && <AvatarImage src={tweet.authorAvatarUrl} alt={tweet.authorName} />}
                    <AvatarFallback className="text-[8px] font-bold bg-secondary">{initials}</AvatarFallback>
                  </Avatar>
                  <span className="text-[10px] font-semibold text-muted-foreground flex-1 truncate">
                    @{tweet.authorHandle}
                  </span>
                  <a href={tweet.sourceUrl} target="_blank" rel="noopener noreferrer"
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground">
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-3">{tweet.text}</p>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleInsert(tweet)}
                  className="w-full h-6 text-[10px] font-bold text-primary opacity-0 group-hover:opacity-100 transition-opacity hover:bg-primary/10 rounded-lg gap-1"
                >
                  <Plus className="h-3 w-3 stroke-[2.5]" />
                  Insert reference
                </Button>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
