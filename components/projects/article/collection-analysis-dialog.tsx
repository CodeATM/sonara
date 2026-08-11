"use client";

import * as React from "react";
import type { Collection } from "@/types/collections";
import type { Tweet } from "@/types/tweets";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  Database,
  Users,
  Tag,
  MessagesSquare,
  Heart,
  Repeat2,
  MessageCircle,
  Zap,
  TrendingUp,
  Sparkles,
  Plus,
} from "lucide-react";
import { analyzeCollection, type CollectionAnalysis } from "@/lib/article/collection-analysis";
import { cn } from "@/lib/utils";

export interface CollectionAnalysisDialogProps {
  collection?: Collection;
  tweets: Tweet[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInsertSource: (tweet: Tweet) => void;
}

function formatCompact(value: number): string {
  if (!Number.isFinite(value)) return "0";
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(value);
}

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function initialsFor(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function CollectionAnalysisDialog({
  collection,
  tweets,
  open,
  onOpenChange,
  onInsertSource,
}: CollectionAnalysisDialogProps) {
  const analysis = React.useMemo<CollectionAnalysis>(
    () => analyzeCollection(tweets),
    [tweets],
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-card border-border/80 p-0 gap-0 overflow-hidden font-sans">
        <DialogHeader className="p-6 pb-4">
          <DialogTitle className="flex items-center gap-2 text-left">
            <span className="h-8 w-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Sparkles className="h-4 w-4" />
            </span>
            <div className="min-w-0 leading-tight">
              <h4 className="font-bold text-sm text-foreground truncate">Collection Analysis</h4>
              <span className="text-xs text-muted-foreground block">{collection?.name ?? "Unnamed Collection"}</span>
            </div>
          </DialogTitle>
          <DialogDescription className="text-[11px] text-muted-foreground leading-relaxed">
            Derived from the {analysis.tweetCount} saved tweet{analysis.tweetCount === 1 ? "" : "s"} in this
            collection — engagement, contributors and themes, updated live.
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 overflow-y-auto max-h-[55vh]">
          {/* Stat tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { label: "Tweets", value: formatCompact(analysis.tweetCount), icon: Database },
              { label: "Contributors", value: formatCompact(analysis.authorCount), icon: Users },
              { label: "Threads", value: formatCompact(analysis.threadCount), icon: MessagesSquare },
              { label: "Tags", value: formatCompact(analysis.tagCount), icon: Tag },
            ].map((stat) => (
              <div key={stat.label} className="border border-border/10 bg-secondary/10 rounded-xl px-3.5 py-3">
                <stat.icon className="h-3.5 w-3.5 text-muted-foreground/60" />
                <p className="text-xl font-extrabold text-foreground mt-1.5 leading-none">{stat.value}</p>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mt-1">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Engagement stats */}
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { label: "Total Engagement", value: formatCompact(analysis.totalEngagement), icon: Zap, tone: "text-primary" },
              { label: "Avg per Tweet", value: formatCompact(Math.round(analysis.avgEngagement)), icon: TrendingUp, tone: "text-primary" },
              { label: "Likes", value: formatCompact(analysis.totalLikes), icon: Heart, tone: "text-destructive/80" },
              { label: "Retweets", value: formatCompact(analysis.totalRetweets), icon: Repeat2, tone: "text-success/80" },
            ].map((stat) => (
              <div key={stat.label} className="border border-border/10 rounded-xl px-3.5 py-3">
                <stat.icon className={cn("h-3.5 w-3.5", stat.tone)} />
                <p className="text-xl font-extrabold text-foreground mt-1.5 leading-none">{stat.value}</p>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mt-1">{stat.label}</p>
              </div>
            ))}
          </div>

          <p className="mt-3 text-[10px] font-semibold text-muted-foreground/70">
            Collected between {formatDate(analysis.earliestSaved)} and {formatDate(analysis.latestSaved)}
          </p>

          {/* Contributors */}
          <div className="mt-6">
            <h5 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Users className="h-3 w-3 text-primary" />
              Top Contributors
            </h5>
            {analysis.topAuthors.length === 0 ? (
              <p className="text-xs text-muted-foreground mt-2">No contributors yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 mt-2.5">
                {analysis.topAuthors.map((author) => (
                  <div key={author.handle} className="flex items-center gap-2.5 border border-border/10 rounded-xl px-3 py-2 min-w-0">
                    <Avatar className="h-7 w-7 border border-border/20 shrink-0">
                      {author.avatarUrl && (
                        <AvatarImage src={author.avatarUrl} alt={author.name} className="object-cover" />
                      )}
                      <AvatarFallback className="bg-secondary text-foreground text-[9px] font-bold">
                        {initialsFor(author.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 leading-tight">
                      <p className="text-xs font-bold text-foreground truncate">{author.name}</p>
                      <p className="text-[10px] text-muted-foreground truncate">@{author.handle}</p>
                    </div>
                    <div className="ml-auto shrink-0 text-right leading-tight">
                      <p className="text-xs font-extrabold text-foreground">{author.tweetCount}</p>
                      <p className="text-[9px] text-muted-foreground">tweets</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Popular tags */}
          <div className="mt-6">
            <h5 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Tag className="h-3 w-3 text-primary" />
              Popular Themes
            </h5>
            {analysis.topTags.length === 0 ? (
              <p className="text-xs text-muted-foreground mt-2">No tags on these tweets yet.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {analysis.topTags.map((tag) => (
                  <Badge key={tag.name} variant="outline" className="px-2 py-0.5 text-[10px] font-semibold text-muted-foreground border-border/30 bg-secondary/20 rounded-full">
                    #{tag.name.toLowerCase().replace(/\s+/g, "_")} · {tag.count}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Top engaging tweets */}
          <div className="mt-6 pb-6">
            <h5 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <TrendingUp className="h-3 w-3 text-primary" />
              Highest Signal
            </h5>
            {analysis.topTweets.length === 0 ? (
              <p className="text-xs text-muted-foreground mt-2">No tweets to rank.</p>
            ) : (
              <div className="space-y-1.5 mt-2.5">
                {analysis.topTweets.map((tweet, index) => (
                  <div key={tweet.id} className="flex gap-3 border border-border/10 rounded-xl px-3.5 py-3">
                    <div className="text-sm font-extrabold text-muted-foreground/40 w-5 shrink-0 text-right mt-0.5">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-foreground leading-relaxed line-clamp-3">{tweet.text}</p>
                      <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground font-semibold">
                        <span className="truncate">@{tweet.authorHandle}</span>
                        <span className="flex items-center gap-0.5">
                          <Heart className="h-3 w-3 text-destructive/70" />
                          {formatCompact(tweet.metricsLikes)}
                        </span>
                        <span className="flex items-center gap-0.5">
                          <Repeat2 className="h-3 w-3 text-success/70" />
                          {formatCompact(tweet.metricsRetweets)}
                        </span>
                        <span className="flex items-center gap-0.5">
                          <MessageCircle className="h-3 w-3 text-primary/70" />
                          {formatCompact(tweet.metricsReplies)}
                        </span>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onInsertSource(tweet)}
                      className="h-6 text-[10px] px-2 font-bold text-primary hover:bg-primary/5 rounded border border-transparent hover:border-primary/20 gap-0.5 cursor-pointer self-center shrink-0"
                    >
                      <Plus className="h-3 w-3 stroke-[2.5]" />
                      Insert
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
