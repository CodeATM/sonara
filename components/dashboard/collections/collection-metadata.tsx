"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import { Layers, Tag, Clock, Calendar } from "lucide-react";
import {
  formatTweetCount,
  formatTagCount,
  formatRelativeTime,
  formatCreatedDate,
} from "@/lib/collection-detail-utils";

interface CollectionMetadataProps {
  tweetCount: number;
  uniqueTagCount: number;
  updatedAtTime: string; // ISO date string
  createdAt: string; // ISO date string
}

export function CollectionMetadata({
  tweetCount,
  uniqueTagCount,
  updatedAtTime,
  createdAt,
}: CollectionMetadataProps) {
  const chips = [
    { icon: Layers, label: formatTweetCount(tweetCount) },
    { icon: Tag, label: formatTagCount(uniqueTagCount) },
    { icon: Clock, label: `Updated ${formatRelativeTime(updatedAtTime)}` },
    { icon: Calendar, label: `Created ${formatCreatedDate(createdAt)}` },
  ];

  return (
    <div className="flex flex-wrap gap-2" role="list" aria-label="Collection metadata">
      {chips.map(({ icon: Icon, label }) => (
        <Badge
          key={label}
          variant="outline"
          role="listitem"
          className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-muted-foreground border-border/30 bg-secondary/20 rounded-full select-none"
        >
          <Icon className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
          {label}
        </Badge>
      ))}
    </div>
  );
}
