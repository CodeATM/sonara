"use client";

import React from "react";
import { MoreHorizontal, Pencil, Share2, Download, Archive, Copy, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { CollectionItem } from "@/lib/mock-dashboard-data";

interface CollectionHeaderProps {
  collection: CollectionItem;
  onRename: () => void;
  onArchive: () => void;
  onCreateProject: () => void;
}

export function CollectionHeader({
  collection: _collection,
  onRename,
  onArchive,
  onCreateProject,
}: CollectionHeaderProps) {
  return (
    <header className="flex items-center justify-end gap-2 py-3 border-b border-border/10">
      {/* Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Primary CTA — always visible */}
        <Button size="sm" onClick={onCreateProject}>
          Create Project
        </Button>

        {/* Secondary actions — visible on sm+ */}
        <div className="hidden sm:flex items-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            onClick={onRename}
            aria-label="Rename collection"
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Rename</span>
          </Button>

          <Button
            size="sm"
            variant="ghost"
            aria-label="Share collection"
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Share</span>
          </Button>

          <Button
            size="sm"
            variant="ghost"
            aria-label="Export collection"
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Export</span>
          </Button>

          <Button
            size="sm"
            variant="ghost"
            onClick={onArchive}
            aria-label="Archive collection"
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Archive className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Archive</span>
          </Button>
        </div>

        {/* More Actions dropdown (always visible) — also collapses secondary actions on mobile */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="sm"
              variant="ghost"
              aria-label="More actions"
              className="text-muted-foreground hover:text-foreground"
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            {/* Mobile-only secondary actions */}
            <div className="sm:hidden">
              <DropdownMenuItem onClick={onRename} className="text-xs gap-2">
                <Pencil className="h-3.5 w-3.5" />
                Rename
              </DropdownMenuItem>
              <DropdownMenuItem className="text-xs gap-2">
                <Share2 className="h-3.5 w-3.5" />
                Share
              </DropdownMenuItem>
              <DropdownMenuItem className="text-xs gap-2">
                <Download className="h-3.5 w-3.5" />
                Export
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onArchive} className="text-xs gap-2">
                <Archive className="h-3.5 w-3.5" />
                Archive
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            </div>

            {/* Always-visible overflow actions */}
            <DropdownMenuItem className="text-xs gap-2">
              <Copy className="h-3.5 w-3.5" />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-xs gap-2 text-destructive focus:text-destructive focus:bg-destructive/10">
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
