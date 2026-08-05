"use client";

import * as React from "react";
import Link from "next/link";
import { Lightbulb, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export interface InsightItem {
  id: string;
  text: React.ReactNode;
  linkText: string;
  linkHref: string;
  color: "yellow" | "purple";
}

export function CopilotInsights() {
  const insights: InsightItem[] = [
    {
      id: "insight-1",
      text: (
        <>
          Your <span className="text-amber-400 font-bold">Cybersecurity</span> collection grew 28% this week. Consider generating a trend report.
        </>
      ),
      linkText: "Draft Report",
      linkHref: "/dashboard/studio",
      color: "yellow",
    },
    {
      id: "insight-2",
      text: (
        <>
          Three saved tweets from <span className="text-primary font-bold">Naval</span> have not yet been added to any active project.
        </>
      ),
      linkText: "Review Tweets",
      linkHref: "/dashboard/library",
      color: "purple",
    },
  ];

  return (
    <Card className="border-border/40 bg-card p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-2 mb-5">
        <Lightbulb className="h-4.5 w-4.5 text-primary" />
        <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Copilot Insights
        </h3>
      </div>

      {/* Content list */}
      <CardContent className="p-0 flex flex-col gap-4">
        {insights.map((insight) => (
          <div
            key={insight.id}
            className="flex gap-3.5 bg-secondary/20 p-4 rounded-xl border border-border/10 transition-colors hover:bg-secondary/30"
          >
            {/* Left Accent Bar */}
            <div
              className={`w-[3px] rounded-full shrink-0 self-stretch ${
                insight.color === "yellow" ? "bg-amber-400" : "bg-primary"
              }`}
            />

            {/* Right Text Block */}
            <div className="flex-1 space-y-2 min-w-0">
              <p className="text-xs sm:text-sm text-foreground/90 font-medium leading-relaxed">
                {insight.text}
              </p>
              <Link
                href={insight.linkHref}
                className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
              >
                <span>{insight.linkText}</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
