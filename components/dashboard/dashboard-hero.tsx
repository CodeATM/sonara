"use client";

import * as React from "react";
import { Play, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export interface DashboardHeroProps {
  userName?: string;
  newTweetsCount?: number;
  inReviewCount?: number;
  onContinueProject?: () => void;
  onNewProject?: () => void;
}

export function DashboardHero({
  userName = "Alex",
  newTweetsCount = 42,
  inReviewCount = 2,
  onContinueProject,
  onNewProject,
}: DashboardHeroProps) {
  // Extract first name
  const firstName = userName.split(" ")[0] || "Creator";

  return (
    <Card className="relative overflow-hidden border-border/40 bg-gradient-to-r from-card via-card/95 to-secondary/30 p-8 shadow-sm transition-all duration-300">
      {/* Dynamic ambient gradient elements */}
      <div
        className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full opacity-40 blur-3xl transition-opacity dark:opacity-20"
        style={{
          background: "radial-gradient(circle, var(--primary) 0%, transparent 70%)",
        }}
      />
      <div
        className="pointer-events-none absolute -bottom-20 left-1/3 h-60 w-60 rounded-full opacity-30 blur-2xl transition-opacity dark:opacity-10"
        style={{
          background: "radial-gradient(circle, var(--accent-soft) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2.5 max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            Welcome back, {firstName}.
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
            You&apos;ve collected <span className="text-foreground font-semibold">{newTweetsCount} new tweets</span> since yesterday. {inReviewCount} podcast {inReviewCount === 1 ? "episode" : "episodes"} are ready for review.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3.5 shrink-0">
          <Button
            onClick={onContinueProject}
            className="bg-primary text-primary-foreground hover:bg-primary/95 shadow-sm active:scale-[0.98] transition-transform font-semibold px-5 h-11 rounded-lg gap-2 cursor-pointer"
          >
            <Play className="fill-current stroke-none h-4 w-4" />
            Continue Project
          </Button>
          <Button
            onClick={onNewProject}
            variant="outline"
            className="border-border hover:bg-accent/30 hover:border-strong-border active:scale-[0.98] transition-transform font-semibold px-5 h-11 rounded-lg gap-2 cursor-pointer bg-transparent"
          >
            <Plus className="h-4 w-4 text-muted-foreground" />
            New Project
          </Button>
        </div>
      </div>
    </Card>
  );
}
