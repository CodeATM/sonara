"use client";

import React, { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TweetItem } from "@/lib/mock-dashboard-data";
import { useWorkspaceStore } from "@/components/providers/workspace-store";
import { useCollections } from "@/hooks/use-collections";
import { mapItemToTweet } from "@/lib/tweet-mapper";
import { TagPickerContent } from "./tag-picker";
import { TweetInsightDialog } from "@/components/projects/article/tweet-insight-dialog";
import { 
  Star, 
  FolderPlus, 
  Tag, 
  Trash2, 
  Archive, 
  FolderOpen,
  Layers,
  CheckCircle2,
  Eye,
  ArrowRight
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export interface TweetCardProps {
  tweet: TweetItem;
  isSelected: boolean;
  onSelectToggle: () => void;
}

export function TweetCard({ tweet, isSelected, onSelectToggle }: TweetCardProps) {
  const { 
    toggleFavorite, 
    toggleArchive, 
    deleteTweet, 
    moveTweetToCollection,
    addTweetTags,
    removeTweetTag
  } = useWorkspaceStore();

  const { data: collectionsData } = useCollections({ limit: 100 });
  const collectionList = collectionsData?.items ?? [];
  const collection = collectionList.find((c) => (c.publicId ?? c.id) === tweet.collectionId);

  const [isTagPopoverOpen, setIsTagPopoverOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const handleDelete = () => {
    toast(`Delete this tweet?`, {
      description: "The tweet will be removed from your library.",
      action: {
        label: "Delete",
        onClick: () => deleteTweet(tweet.id),
      },
      cancel: {
        label: "Cancel",
        onClick: () => toast.dismiss(),
      },
    });
  };

  const initials = tweet.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const isVerified = ["alexc_dev", "naval", "paulg"].includes(tweet.handle);
  
  // Detect if the tweet is part of a thread
  const isThread = tweet.content.includes("🧵") || tweet.content.includes("1/") || tweet.tags.includes("thread") || tweet.mediaType === "thread";

  // Check if this is a short, punchy quote tweet
  const isShortQuote = tweet.content.length < 85 && tweet.mediaType === "text";

  const handleCardClick = (e: React.MouseEvent) => {
    // Avoid opening details when clicking inside interactive triggers
    const target = e.target as HTMLElement;
    if (
      target.closest("button") || 
      target.closest("a") || 
      target.closest("input") || 
      target.closest("[role='menuitem']") || 
      target.closest("[role='combobox']") ||
      target.closest(".z-20")
    ) {
      return;
    }
    setIsDetailOpen(true);
  };

  return (
    <>
    <Card 
      onClick={handleCardClick}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-xl border border-border/20 dark:border-white/[0.03] bg-card p-6 shadow-xs transition-all duration-200 hover:shadow-sm hover:border-border/50 hover:bg-secondary/[0.02] dark:hover:bg-white/[0.01] cursor-pointer ${
        isSelected ? "ring-2 ring-primary/40 border-primary/30 bg-primary/[0.01]" : ""
      }`}
    >
      
      {/* Selection Checkbox (Top Left - appears on hover or locks when selected) */}
      <div className="absolute top-4.5 left-4 z-10">
        <Checkbox 
          id={`check-${tweet.id}`}
          checked={isSelected} 
          onCheckedChange={onSelectToggle}
          className={`h-4.5 w-4.5 rounded-md cursor-pointer transition-opacity border-border/50 data-[state=checked]:bg-primary data-[state=checked]:border-primary ${
            isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
          }`}
        />
      </div>

      {/* Favorite Star (Top Right) */}
      <div className="absolute top-3.5 right-3.5 z-10">
        <button
          onClick={() => toggleFavorite(tweet.id)}
          className={`p-1 rounded-lg hover:bg-secondary cursor-pointer transition-all duration-150 ${
            tweet.isFavorite 
              ? "text-warning opacity-100 scale-105" 
              : "text-muted-foreground/35 hover:text-foreground opacity-0 group-hover:opacity-100"
          }`}
        >
          <Star className="h-4.5 w-4.5 fill-current" />
        </button>
      </div>

      {/* Content Area */}
      <div className="space-y-4 flex-1 flex flex-col justify-between">
        
        {/* Creator Info Header (right padded to prevent overlapping with favorite button) */}
        <div className="flex gap-2.5 items-center pr-8 sm:pr-10 pl-5">
          <Avatar className="h-8 w-8 shrink-0 border border-border/15">
            {tweet.avatarUrl && (
              <AvatarImage src={tweet.avatarUrl} alt={tweet.name} className="object-cover" />
            )}
            <AvatarFallback className="bg-secondary text-secondary-foreground font-semibold text-xs">
              {initials}
            </AvatarFallback>
          </Avatar>
          
          <div className="min-w-0 flex-1 leading-none">
            <div className="flex items-center gap-0.5">
              <span className="font-semibold text-sm text-foreground truncate">
                {tweet.name}
              </span>
              {isVerified && (
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-primary fill-current shrink-0">
                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                </svg>
              )}
            </div>
            <span className="text-xs text-muted-foreground truncate block mt-0.5">
              @{tweet.handle}
            </span>
          </div>

          <div className="text-[11px] text-muted-foreground/60 self-start pt-0.5 shrink-0">
            {tweet.timeAgo}
          </div>
        </div>

        {/* Tweet content (Hero Typography) */}
        <div className="flex-1 flex flex-col justify-center py-2 h-[7.25rem]">
          {isShortQuote ? (
            <p className="text-base sm:text-lg font-light text-foreground/95 tracking-wide text-center leading-relaxed font-serif italic py-2 line-clamp-4">
              &ldquo;{tweet.content}&rdquo;
            </p>
          ) : (
            <p className="text-[14px] sm:text-[14.5px] text-foreground/90 leading-relaxed font-normal whitespace-pre-wrap break-words pr-1 line-clamp-5">
              {tweet.content}
            </p>
          )}
        </div>

        {/* Media Preview if available */}
        {tweet.mediaType === "image" && tweet.mediaUrls && tweet.mediaUrls.length > 0 && (
          <div className="relative rounded-lg overflow-hidden border border-border/20 bg-muted/10 aspect-video max-h-44 shadow-sm select-none">
            <img 
              src={tweet.mediaUrls[0]} 
              alt="Tweet Media" 
              className="w-full h-full object-cover"
            />
            {tweet.mediaUrls.length > 1 && (
              <span className="absolute bottom-2.5 right-2.5 bg-neutral-900/85 backdrop-blur-md text-[10.5px] font-bold px-2 py-0.5 rounded text-white">
                +{tweet.mediaUrls.length - 1} Images
              </span>
            )}
          </div>
        )}

        {/* Lower contrast tag list */}
        {tweet.tags && tweet.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {tweet.tags.map((tag) => (
              <Badge 
                key={tag} 
                variant="outline" 
                className="text-[10px] font-medium px-2 py-0.2 bg-secondary/35 text-muted-foreground/80 border-0 rounded-full lowercase hover:bg-secondary/60 hover:text-foreground tracking-normal flex items-center gap-0.5 select-none"
              >
                #{tag.toLowerCase()}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeTweetTag(tweet.id, tag);
                  }}
                  className="ml-0.5 text-[9px] opacity-40 hover:opacity-100 cursor-pointer text-muted-foreground"
                >
                  &times;
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Footer and Hover Actions Panel */}
      <div className="flex items-center justify-between border-t border-border/10 pt-4 mt-4 shrink-0">
        
        {/* Collection folder pill & Thread Indicator */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {tweet.collectionId ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/collections/${tweet.collectionId}`}>
                  <Badge
                    variant="outline"
                    className="text-[10.5px] bg-primary/10 text-primary border-primary/25 px-2 py-0.5 font-semibold flex items-center gap-1 rounded-full truncate max-w-[140px] select-none hover:bg-primary/15 hover:border-primary/40 transition-colors cursor-pointer"
                  >
                    <FolderOpen className="h-3 w-3 shrink-0 opacity-90" />
                    <span className="truncate">{collection?.name ?? tweet.collection}</span>
                  </Badge>
                </Link>
              </TooltipTrigger>
              <TooltipContent
                side="top"
                align="start"
                className="w-64 bg-card text-foreground border border-border/40 shadow-lg p-3 rounded-xl"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 font-bold text-sm">
                    <FolderOpen className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="truncate">{collection?.name ?? tweet.collection}</span>
                  </div>
                  {collection?.description ? (
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{collection.description}</p>
                  ) : null}
                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground/80">
                    <span>{collection?.tweetCount ?? 0} {collection?.tweetCount === 1 ? "tweet" : "tweets"}</span>
                    {collection?.status ? (
                      <>
                        <span>·</span>
                        <span className="capitalize">{collection.status}</span>
                      </>
                    ) : null}
                  </div>
                  <Link
                    href={`/dashboard/collections/${tweet.collectionId}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline pt-1"
                  >
                    See more
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </TooltipContent>
            </Tooltip>
          ) : (
            <Badge 
              variant="outline" 
              className="text-[10.5px] bg-secondary/15 text-muted-foreground/60 border-border/20 px-2 py-0.5 font-medium flex items-center gap-1 rounded-full select-none"
            >
              <span className="h-1 w-1 rounded-full bg-muted-foreground/40 shrink-0" />
              Inbox
            </Badge>
          )}
          
          {isThread && (
            <Badge 
              variant="outline" 
              className="text-[9.5px] font-bold px-1.5 py-0.5 uppercase border-primary/20 bg-primary/5 text-primary rounded-full flex items-center gap-0.5 tracking-wider select-none shrink-0"
            >
              <Layers className="h-2.5 w-2.5" />
              Thread
            </Badge>
          )}
        </div>

        {/* Date / Archive metadata */}
        <span className="text-[10.5px] text-muted-foreground/50 font-medium tracking-normal select-none group-hover:opacity-0 transition-opacity">
          Captured X
        </span>

        {/* Floating glass action console (fades in on hover, responsive light/dark theme) */}
        <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 bg-background/95 dark:bg-neutral-950/90 backdrop-blur-xl rounded-full px-2 py-1 shadow-lg border border-border dark:border-neutral-850/80 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-all duration-200 flex items-center gap-1.5 z-20">
          
          {/* Add to Collection */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full cursor-pointer hover:bg-muted dark:hover:bg-neutral-800 text-muted-foreground hover:text-foreground dark:text-neutral-400 dark:hover:text-white p-0">
                <FolderPlus className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" className="w-48">
              <DropdownMenuLabel className="text-xs">Add to Collection</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {collectionList.length === 0 && (
                <div className="px-2 py-1.5 text-xs text-muted-foreground">No collections yet</div>
              )}
              {collectionList.map((col) => (
                <DropdownMenuItem 
                  key={col.id} 
                  onClick={() => moveTweetToCollection(tweet.id, col.publicId ?? col.id, col.name)}
                  className="text-xs justify-between gap-2"
                >
                  <span className="truncate">{col.name}</span>
                  {tweet.collectionId === (col.publicId ?? col.id) && <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />}
                </DropdownMenuItem>
              ))}
              {tweet.collectionId && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={() => moveTweetToCollection(tweet.id, null)}
                    className="text-xs text-destructive hover:bg-destructive/10"
                  >
                    Remove from Collection
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Manage Tags */}
          <Popover open={isTagPopoverOpen} onOpenChange={setIsTagPopoverOpen}>
            <PopoverTrigger asChild>
              <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full cursor-pointer hover:bg-muted dark:hover:bg-neutral-800 text-muted-foreground hover:text-foreground dark:text-neutral-400 dark:hover:text-white p-0">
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

          {/* Archive Toggle */}
          <Button 
            size="icon" 
            variant="ghost" 
            onClick={() => toggleArchive(tweet.id)}
            className={`h-8 w-8 rounded-full cursor-pointer hover:bg-muted dark:hover:bg-neutral-800 text-muted-foreground hover:text-foreground dark:text-neutral-400 dark:hover:text-white p-0 ${tweet.isArchived ? "text-primary bg-primary/10" : ""}`}
            title={tweet.isArchived ? "Unarchive" : "Archive"}
          >
            <Archive className="h-4 w-4" />
          </Button>

          {/* Details */}
          <Button 
            size="icon" 
            variant="ghost" 
            onClick={(e) => {
              e.stopPropagation();
              setIsDetailOpen(true);
            }}
            className="h-8 w-8 rounded-full cursor-pointer hover:bg-muted dark:hover:bg-neutral-800 text-muted-foreground hover:text-foreground dark:text-neutral-400 dark:hover:text-white p-0"
            title="View details"
          >
            <Eye className="h-4 w-4" />
          </Button>

          {/* Delete Tweet */}
          <Button 
            size="icon" 
            variant="ghost" 
            onClick={handleDelete}
            className="h-8 w-8 rounded-full cursor-pointer hover:bg-rose-500/10 text-muted-foreground hover:text-rose-500 dark:text-neutral-450 dark:hover:text-rose-400 p-0"
            title="Delete Tweet"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>

      </div>
    </Card>

    <TweetInsightDialog
      tweet={isDetailOpen ? mapItemToTweet(tweet) : null}
      collectionName={collection?.name}
      onClose={() => setIsDetailOpen(false)}
      onInsert={() => setIsDetailOpen(false)}
    />
    </>
  );
}

export function getTagStyles(tag: string): string {
  switch (tag.toLowerCase()) {
    case "finance": return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20 dark:bg-emerald-950/20 dark:text-emerald-450";
    case "saas": return "bg-blue-500/10 text-blue-500 border-blue-500/20 dark:bg-blue-950/20 dark:text-blue-450";
    case "startup": return "bg-amber-500/10 text-amber-500 border-amber-500/20 dark:bg-amber-950/20 dark:text-amber-450";
    default: return "bg-secondary text-secondary-foreground dark:bg-neutral-800/60 dark:text-neutral-300";
  }
}
