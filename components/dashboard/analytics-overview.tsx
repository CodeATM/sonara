"use client";

import * as React from "react";
import { Folder, Mic } from "lucide-react";
import { AnalyticsCard } from "./analytics-card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { AnalyticsStats } from "@/lib/mock-dashboard-data";

export interface AnalyticsOverviewProps {
  stats: AnalyticsStats;
  onNavigate?: (section: string) => void;
}

export function AnalyticsOverview({ stats, onNavigate }: AnalyticsOverviewProps) {
  // Bar heights for the mini bar chart (Tweets Collected)
  const barHeights = stats.tweetsCollected.history;
  const maxBarHeight = Math.max(...barHeights, 1);
  const trendValue = stats.tweetsCollected.trendPercentage;
  const trendIsPositive = trendValue >= 0;

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {/* 1. Tweets Collected Card */}
      <AnalyticsCard
        title="Tweets Collected"
        metric={stats.tweetsCollected.total.toLocaleString()}
        metadata={`+${stats.tweetsCollected.todayChange} today`}
        trend={{
          value: `${trendIsPositive ? "+" : ""}${trendValue}%`,
          isPositive: trendIsPositive,
        }}
        linkText="View Library"
        onLinkClick={() => onNavigate?.("tweets")}
        chart={
          <div className="flex h-8 items-end gap-1.5 pt-2">
            {barHeights.map((val, idx) => {
              const heightPercentage = (val / maxBarHeight) * 100;
              const isLast = idx === barHeights.length - 1;
              const isSecondLast = idx === barHeights.length - 2;
              return (
                <div
                  key={idx}
                  className="w-full rounded-sm transition-all duration-300"
                  style={{
                    height: `${Math.max(heightPercentage, 15)}%`,
                    backgroundColor: isLast
                      ? "var(--primary)"
                      : isSecondLast
                      ? "color-mix(in srgb, var(--primary) 70%, transparent)"
                      : "color-mix(in srgb, var(--primary) 25%, transparent)",
                  }}
                  title={`Day ${idx + 1}: ${val}`}
                />
              );
            })}
          </div>
        }
      />

      {/* 2. Collections Card */}
      <AnalyticsCard
        title="Collections"
        metric={stats.collections.total}
        metadata={`Largest: ${stats.collections.largestName} (${stats.collections.largestCount})`}
        icon={<Folder className="h-4.5 w-4.5" />}
        linkText="Open Collections"
        onLinkClick={() => onNavigate?.("collections")}
      >
        <div className="mt-4 flex flex-col gap-1 rounded-lg bg-secondary/30 p-2.5 border border-border/10 text-xs">
          <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
            Recently Updated
          </span>
          <span className="font-medium text-foreground">
            {stats.collections.recentlyUpdated}
          </span>
        </div>
      </AnalyticsCard>

      {/* 3. AI Generations Card */}
      <AnalyticsCard
        title="AI Generations"
        metric={stats.aiGenerations.total.toLocaleString()}
        metadata={`Completed (${stats.aiGenerations.failed} Failed)`}
        badge={
          <Badge
            variant="outline"
            className="border-primary/20 bg-primary/10 text-primary-foreground font-semibold px-2 py-0.5 rounded text-[10px] flex items-center gap-1"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            {stats.aiGenerations.runningCount} RUNNING
          </Badge>
        }
        linkText="Open Queue"
        onLinkClick={() => onNavigate?.("queue")}
        chart={
          <div className="space-y-1.5 pt-2">
            <Progress
              value={stats.aiGenerations.progress}
              className="h-1.5 bg-secondary/50"
              indicatorClassName="bg-gradient-to-r from-primary to-primary/80"
            />
          </div>
        }
      />

      {/* 4. Podcast Projects Card */}
      <AnalyticsCard
        title="Podcast Projects"
        metric={stats.podcastProjects.total}
        metadata={`${stats.podcastProjects.drafts} In progress ${stats.podcastProjects.ready} Ready`}
        icon={<Mic className="h-4.5 w-4.5" />}
        linkText="Continue"
        onLinkClick={() => onNavigate?.("projects")}
      >
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <div className="flex h-5 w-5 items-center justify-center rounded-full border border-border bg-secondary/50 text-[9px] font-bold text-muted-foreground">
              P1
            </div>
            <div className="flex h-5 w-5 items-center justify-center rounded-full border border-border bg-secondary/50 text-[9px] font-bold text-muted-foreground">
              P2
            </div>
          </div>
        </div>
      </AnalyticsCard>
    </div>
  );
}
