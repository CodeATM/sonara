"use client";

import * as React from "react";
import type { Collection } from "@/types/collections";
import type { Tweet } from "@/types/tweets";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Database, Search, Sparkles, Plus, Calendar, ArrowUpRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export interface ArticleSourcesProps {
  collection?: Collection;
  tweets: Tweet[];
  onInsertSource: (tweet: Tweet) => void;
}

export function ArticleSources({
  collection,
  tweets,
  onInsertSource,
}: ArticleSourcesProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [inspectedTweet, setInspectedTweet] = React.useState<Tweet | null>(null);

  const filteredTweets = React.useMemo(() => {
    if (!searchQuery.trim()) return tweets;
    const q = searchQuery.toLowerCase();
    return tweets.filter(
      (t) =>
        t.text.toLowerCase().includes(q) ||
        t.authorName.toLowerCase().includes(q) ||
        t.authorHandle.toLowerCase().includes(q)
    );
  }, [tweets, searchQuery]);

  // Compute unique tag count
  const tagCount = React.useMemo(() => {
    const allTags = tweets.flatMap((t) => t.tags.map((tag) => tag.name));
    return new Set(allTags).size;
  }, [tweets]);

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  };

  return (
    <aside className="w-80 border-r border-border/40 bg-card/15 flex flex-col h-full shrink-0 select-none">
      
      {/* Active source collection section */}
      <div className="p-4 border-b border-border/10 space-y-4">
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Source Collection</span>
          <h3 className="font-bold text-sm text-foreground leading-snug flex items-center gap-1.5 truncate">
            <Database className="h-4 w-4 text-primary shrink-0" />
            {collection?.name || "AI Agents Research"}
          </h3>
          <span className="text-[11px] text-muted-foreground block font-medium">
            {tweets.length} Tweets &bull; {tagCount || 8} Tags
          </span>
        </div>

        <Button
          variant="outline"
          size="sm"
          className="w-full h-8 font-semibold text-xs rounded-lg border-border/40 hover:bg-secondary/40 gap-1.5 cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          Analyze Collection
        </Button>
      </div>

      {/* Relevant Sources header + search box */}
      <div className="p-4 space-y-3 pb-2 shrink-0">
        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Relevant Sources</span>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/50" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tweets in collection..."
            className="pl-9 pr-3 h-8.5 text-xs bg-background/40 border-border/15 focus-visible:ring-primary/45 rounded-lg"
          />
        </div>
      </div>

      {/* Tweets scroll area */}
      <div className="flex-1 overflow-y-auto p-4 pt-1 space-y-3">
        {filteredTweets.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-8">No matching tweets found.</p>
        ) : (
          filteredTweets.map((tweet) => {
            const initials = tweet.authorName
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();
            
            const firstTag = tweet.tags?.[0]?.name;

            return (
              <Card
                key={tweet.id}
                className="border-border/15 bg-card hover:border-border/45 transition-all duration-200 shadow-2xs group/card"
              >
                <CardContent className="p-4 space-y-3">
                  {/* Top row: Author profile + optional tag tag */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Avatar className="h-6 w-6 border border-border/20 shrink-0">
                        {tweet.authorAvatarUrl && (
                          <AvatarImage src={tweet.authorAvatarUrl} alt={tweet.authorName} className="object-cover" />
                        )}
                        <AvatarFallback className="bg-secondary text-foreground text-[9px] font-bold">
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 leading-none">
                        <p className="font-semibold text-xs text-foreground truncate">{tweet.authorName}</p>
                        <p className="text-[10px] text-muted-foreground truncate mt-0.5">@{tweet.authorHandle}</p>
                      </div>
                    </div>

                    {firstTag && (
                      <Badge variant="outline" className="text-[9.5px] font-semibold bg-secondary/35 text-muted-foreground px-1.5 py-0 border-0 rounded-sm shrink-0">
                        {firstTag}
                      </Badge>
                    )}
                  </div>

                  {/* Tweet content text */}
                  <p
                    onClick={() => setInspectedTweet(tweet)}
                    className="text-xs text-muted-foreground leading-relaxed line-clamp-3 hover:text-foreground transition-colors cursor-pointer pr-1"
                  >
                    {tweet.text}
                  </p>

                  {/* Card bottom: date + Insert action button */}
                  <div className="flex items-center justify-between pt-1 border-t border-border/5">
                    <span className="text-[10px] text-muted-foreground/60 flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(tweet.createdAt || tweet.savedAt)}
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onInsertSource(tweet)}
                      className="h-6 text-[10px] px-2 font-bold text-primary group-hover/card:bg-primary/5 rounded border border-transparent hover:border-primary/20 gap-0.5 cursor-pointer transition-all"
                    >
                      <Plus className="h-3 w-3 stroke-[2.5]" />
                      Insert
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Tweet Details Dialog for inspecting */}
      {inspectedTweet && (
        <Dialog open={Boolean(inspectedTweet)} onOpenChange={() => setInspectedTweet(null)}>
          <DialogContent className="max-w-md bg-card border-border/80 p-6">
            <DialogHeader className="space-y-4">
              <DialogTitle className="flex items-center gap-2.5">
                <Avatar className="h-9 w-9 border border-border/20">
                  {inspectedTweet.authorAvatarUrl && (
                    <AvatarImage src={inspectedTweet.authorAvatarUrl} alt={inspectedTweet.authorName} className="object-cover" />
                  )}
                  <AvatarFallback className="bg-secondary text-foreground text-xs font-semibold">
                    {inspectedTweet.authorName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="text-left min-w-0 leading-none">
                  <h4 className="font-bold text-sm text-foreground">{inspectedTweet.authorName}</h4>
                  <span className="text-xs text-muted-foreground mt-0.5 block">@{inspectedTweet.authorHandle}</span>
                </div>
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Captured insight detail, saved in collection {collection?.name}.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 pt-2">
              <p className="text-sm text-foreground leading-relaxed bg-secondary/15 p-4 rounded-xl border border-border/5 whitespace-pre-wrap select-text">
                {inspectedTweet.text}
              </p>

              <div className="flex flex-wrap gap-1.5 items-center">
                <span className="text-[10px] font-bold text-muted-foreground uppercase mr-1">Tags:</span>
                {inspectedTweet.tags.length === 0 ? (
                  <span className="text-xs text-muted-foreground italic">none</span>
                ) : (
                  inspectedTweet.tags.map((t) => (
                    <Badge key={t.id} variant="secondary" className="text-[10px] font-semibold">
                      #{t.name.toLowerCase()}
                    </Badge>
                  ))
                )}
              </div>

              {/* metrics indicators */}
              <div className="grid grid-cols-3 gap-3 border-t border-b border-border/10 py-3 text-center text-xs font-semibold text-muted-foreground select-none">
                <div>
                  <span className="text-foreground block font-bold">{inspectedTweet.metricsLikes}</span>
                  Likes
                </div>
                <div>
                  <span className="text-foreground block font-bold">{inspectedTweet.metricsRetweets}</span>
                  Retweets
                </div>
                <div>
                  <span className="text-foreground block font-bold">{inspectedTweet.metricsReplies}</span>
                  Replies
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3.5 mt-4 pt-2 justify-end">
              {inspectedTweet.sourceUrl && (
                <Button asChild variant="outline" size="sm" className="h-9 font-semibold text-xs border-border/60">
                  <a href={inspectedTweet.sourceUrl} target="_blank" rel="noopener noreferrer" className="gap-1">
                    View on X
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </Button>
              )}
              <Button
                size="sm"
                onClick={() => {
                  onInsertSource(inspectedTweet);
                  setInspectedTweet(null);
                }}
                className="h-9 font-semibold text-xs bg-primary text-primary-foreground hover:bg-primary/95"
              >
                Insert Reference
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

    </aside>
  );
}
