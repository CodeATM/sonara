"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TweetItem } from "@/lib/mock-dashboard-data";
import { useWorkspaceStore } from "@/components/providers/workspace-store";
import { useCollections } from "@/hooks/use-collections";
import { 
  Star, 
  FolderPlus, 
  Tag, 
  Trash2, 
  Archive, 
  FolderOpen,
  CheckCircle2,
  Eye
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
import { Input } from "@/components/ui/input";

export interface TweetListItemProps {
  tweet: TweetItem;
  isSelected: boolean;
  onSelectToggle: () => void;
  onOpenDetails?: () => void;
}

export function TweetListItem({ tweet, isSelected, onSelectToggle, onOpenDetails }: TweetListItemProps) {
  const { 
    toggleFavorite, 
    toggleArchive, 
    deleteTweet, 
    moveTweetToCollection,
    addTweetTags
  } = useWorkspaceStore();

  const { data: collectionsData } = useCollections({ limit: 100 });
  const collectionList = collectionsData?.items ?? [];

  const [isTagPopoverOpen, setIsTagPopoverOpen] = useState(false);
  const [newTagInput, setNewTagInput] = useState("");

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

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTagInput.trim()) {
      addTweetTags(tweet.id, [newTagInput.trim()]);
      setNewTagInput("");
    }
  };

  const handleRowClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (
      target.closest("button") || 
      target.closest("a") || 
      target.closest("input") || 
      target.closest("[role='menuitem']") || 
      target.closest("[role='combobox']")
    ) {
      return;
    }
    onSelectToggle();
  };

  return (
    <div 
      onClick={handleRowClick}
      className={`group flex items-center justify-between gap-4 p-4 border border-border/10 dark:border-white/[0.02] rounded-xl bg-card transition-all duration-150 hover:bg-secondary/[0.03] dark:hover:bg-white/[0.01] hover:border-border/30 cursor-pointer ${
        isSelected ? "ring-2 ring-primary/40 border-primary/30 bg-primary/[0.01]" : ""
      }`}
    >
      
      {/* Checkbox and Star Favorites */}
      <div className="flex items-center gap-3 shrink-0">
        <Checkbox 
          id={`list-check-${tweet.id}`}
          checked={isSelected} 
          onCheckedChange={onSelectToggle}
          className={`h-4.5 w-4.5 rounded-md cursor-pointer transition-opacity border-border/50 data-[state=checked]:bg-primary data-[state=checked]:border-primary ${
            isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          }`}
        />
        <button
          onClick={() => toggleFavorite(tweet.id)}
          className={`p-1 rounded-lg hover:bg-secondary transition-all cursor-pointer ${
            tweet.isFavorite ? "text-warning opacity-100" : "text-muted-foreground/35 hover:text-foreground opacity-0 group-hover:opacity-100"
          }`}
        >
          <Star className="h-4 w-4 fill-current" />
        </button>
      </div>

      {/* Avatar and Creator Details */}
      <div className="flex items-center gap-3 shrink-0 w-[150px] min-w-0">
        <Avatar className="h-8 w-8 border border-border/15">
          {tweet.avatarUrl && (
            <AvatarImage src={tweet.avatarUrl} alt={tweet.name} className="object-cover" />
          )}
          <AvatarFallback className="bg-secondary text-secondary-foreground font-semibold text-[10px]">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 leading-tight">
          <div className="font-semibold text-xs text-foreground truncate">
            {tweet.name}
          </div>
          <div className="text-[10px] text-muted-foreground truncate">
            @{tweet.handle}
          </div>
        </div>
      </div>

      {/* Tweet Body Content Text (static truncation, no hover shifts) */}
      <div className="flex-1 min-w-0">
        <p className="text-[13px] text-foreground/80 font-normal leading-relaxed truncate pr-4">
          {tweet.content}
        </p>
      </div>

      {/* Horizontal Tag Pills */}
      <div className="hidden md:flex items-center gap-1 shrink-0 w-[180px] flex-wrap justify-end">
        {tweet.tags && tweet.tags.slice(0, 2).map((tag) => (
          <Badge 
            key={tag} 
            variant="outline" 
            className="text-[9px] font-medium px-2 py-0.2 bg-secondary/35 text-muted-foreground/80 border-0 rounded-full lowercase tracking-normal flex items-center gap-0.5 shrink-0"
          >
            #{tag.toLowerCase()}
          </Badge>
        ))}
        {tweet.tags && tweet.tags.length > 2 && (
          <Badge variant="outline" className="text-[9px] font-bold text-muted-foreground/60 border-0 bg-secondary/20 px-1.5 py-0.2 rounded-full shrink-0">
            +{tweet.tags.length - 2}
          </Badge>
        )}
      </div>

      {/* Collection State Badge */}
      <div className="hidden lg:flex items-center shrink-0 w-[140px] justify-end">
        {tweet.collectionId ? (
          <Badge 
            variant="outline"
            className="text-[9.5px] bg-secondary/25 text-muted-foreground/80 border-border/15 px-2 py-0.5 font-medium flex items-center gap-1 rounded-full truncate max-w-[120px]"
          >
            <FolderOpen className="h-3 w-3 shrink-0 opacity-70" />
            <span className="truncate">{tweet.collection}</span>
          </Badge>
        ) : (
          <Badge 
            variant="outline" 
            className="text-[9.5px] bg-secondary/15 text-muted-foreground/50 border-border/20 px-2 py-0.5 font-medium rounded-full"
          >
            Inbox
          </Badge>
        )}
      </div>

      {/* Elapsed Capture Time */}
      <div className="text-[10px] text-muted-foreground/60 shrink-0 w-[60px] text-right font-medium">
        {tweet.timeAgo}
      </div>

      {/* Hover action items (aligned to match tweet card sizing) */}
      <div className="flex items-center gap-0.5 shrink-0 w-[110px] justify-end opacity-0 group-hover:opacity-100 transition-opacity duration-150">
        
        {/* Add to Collection */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="icon" variant="ghost" className="h-7 w-7 rounded-full cursor-pointer hover:bg-neutral-800/10 text-neutral-450 hover:text-foreground p-0">
              <FolderPlus className="h-3.5 w-3.5" />
            </Button>
          </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel className="text-xs">Add to Collection</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {collectionList.length === 0 && (
                <div className="px-2 py-1.5 text-xs text-muted-foreground">No collections yet</div>
              )}
              {collectionList.map((col) => (
                <DropdownMenuItem 
                  key={col.id} 
                  onClick={() => moveTweetToCollection(tweet.id, col.id, col.name)}
                  className="text-xs justify-between gap-2"
                >
                  <span className="truncate">{col.name}</span>
                  {tweet.collectionId === col.id && <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />}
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
            <Button size="icon" variant="ghost" className="h-7 w-7 rounded-full cursor-pointer hover:bg-neutral-800/10 text-neutral-450 hover:text-foreground p-0">
              <Tag className="h-3.5 w-3.5" />
            </Button>
          </PopoverTrigger>
          <PopoverContent side="top" className="w-56 p-3">
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-foreground">Quick Add Tag</h4>
              <form onSubmit={handleAddTag} className="flex gap-2">
                <Input
                  size={28}
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  placeholder="e.g. startup"
                  className="h-7 text-xs px-2 py-0"
                />
                <Button type="submit" size="sm" className="h-7 text-xs px-2 bg-primary">
                  Add
                </Button>
              </form>
            </div>
          </PopoverContent>
        </Popover>

        {/* Archive Toggle */}
        <Button 
          size="icon" 
          variant="ghost" 
          onClick={() => toggleArchive(tweet.id)}
          className={`h-7 w-7 rounded-full cursor-pointer hover:bg-neutral-800/10 text-neutral-455 hover:text-foreground ${tweet.isArchived ? "text-primary bg-primary/5" : ""}`}
          title={tweet.isArchived ? "Unarchive" : "Archive"}
        >
          <Archive className="h-3.5 w-3.5" />
        </Button>

        {/* Details */}
        {onOpenDetails && (
          <Button 
            size="icon" 
            variant="ghost" 
            onClick={() => onOpenDetails()}
            className="h-7 w-7 rounded-full cursor-pointer hover:bg-neutral-800/10 text-neutral-455 hover:text-foreground"
            title="View details"
          >
            <Eye className="h-3.5 w-3.5" />
          </Button>
        )}

        {/* Delete */}
        <Button 
          size="icon" 
          variant="ghost" 
          onClick={handleDelete}
          className="h-7 w-7 rounded-full cursor-pointer hover:bg-rose-500/10 text-neutral-455 hover:text-rose-500"
          title="Delete"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>

    </div>
  );
}
