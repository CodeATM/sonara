"use client";

import * as React from "react";
import Link from "next/link";
import { ContentItem } from "./content-item";
import { TweetItem } from "@/lib/mock-dashboard-data";
import { Card, CardHeader, CardContent } from "@/components/ui/card";

export interface RecentContentProps {
  tweets: TweetItem[];
  onManageFeeds?: () => void;
}

export function RecentContent({ tweets, onManageFeeds }: RecentContentProps) {
  return (
    <Card className="flex flex-col h-full border-border/40 bg-card p-6 shadow-sm">
      {/* Header Panel */}
      <div className="flex items-start justify-between mb-6">
        <div className="space-y-1">
          <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Recent Content Inbox
          </h3>
          <p className="text-xs text-muted-foreground/75 font-medium">
            Latest captures from your feeds
          </p>
        </div>
        <Link
          href="/dashboard/feeds"
          onClick={(e) => {
            if (onManageFeeds) {
              e.preventDefault();
              onManageFeeds();
            }
          }}
          className="text-xs font-semibold text-primary hover:text-primary/80 transition-colors"
        >
          Manage Feeds &rarr;
        </Link>
      </div>

      {/* Tweet Items List */}
      <CardContent className="p-0 flex flex-col gap-4">
        {tweets.map((tweet) => (
          <ContentItem key={tweet.id} tweet={tweet} />
        ))}
      </CardContent>
    </Card>
  );
}
