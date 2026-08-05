"use client";

import * as React from "react";
import Link from "next/link";
import { PipelineCard } from "./pipeline-card";
import { PipelineJob } from "@/lib/mock-dashboard-data";
import { Card } from "@/components/ui/card";

export interface ActivePipelineProps {
  job: PipelineJob;
  onViewAll?: () => void;
}

export function ActivePipeline({ job, onViewAll }: ActivePipelineProps) {
  return (
    <Card className="flex flex-col h-full border-border/40 bg-card p-6 shadow-sm">
      {/* Header Panel */}
      <div className="flex items-start justify-between mb-6">
        <div className="space-y-1">
          <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Active Pipeline
          </h3>
        </div>
        <Link
          href="/dashboard/queue"
          onClick={(e) => {
            if (onViewAll) {
              e.preventDefault();
              onViewAll();
            }
          }}
          className="text-xs font-semibold text-primary hover:text-primary/80 transition-colors"
        >
          View All
        </Link>
      </div>

      {/* Content wrapper */}
      <div className="flex-1 flex flex-col justify-between">
        <PipelineCard job={job} />
      </div>
    </Card>
  );
}
