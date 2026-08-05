"use client";

import * as React from "react";
import { Check, Circle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PipelineJob } from "@/lib/mock-dashboard-data";
import { cn } from "@/lib/utils";

export interface PipelineCardProps {
  job: PipelineJob;
}

export function PipelineCard({ job }: PipelineCardProps) {
  return (
    <Card className="relative overflow-hidden border-border/40 bg-card p-6 shadow-sm">
      {/* Mini top progress indicator */}
      <div className="absolute top-0 inset-x-0">
        <Progress
          value={job.progress}
          className="h-1 rounded-none bg-secondary/30"
          indicatorClassName="bg-primary"
        />
      </div>

      <CardContent className="p-0 space-y-5 pt-1">
        {/* Title and Job status */}
        <div className="flex items-center justify-between">
          <h4 className="font-semibold text-sm text-foreground truncate max-w-[150px] sm:max-w-none">
            {job.projectTitle}
          </h4>
          <Badge
            variant="outline"
            className="border-primary/20 bg-primary/10 text-primary-foreground font-semibold px-2 py-0.5 rounded text-[10px] flex items-center gap-1.5 uppercase"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            {job.status}
          </Badge>
        </div>

        {/* Steps sequence */}
        <div className="space-y-4">
          {job.stages.map((stage, index) => {
            const isCompleted = stage.status === "completed";
            const isActive = stage.status === "active";
            const isPending = stage.status === "pending";

            return (
              <div key={index} className="flex items-center justify-between text-xs sm:text-sm">
                <div className="flex items-center gap-3">
                  {/* Step status icon */}
                  <div className="flex h-5 w-5 items-center justify-center rounded-full shrink-0">
                    {isCompleted && (
                      <div className="flex h-5 w-5 items-center justify-center rounded-full bg-success/20 text-success border border-success/30">
                        <Check className="h-3 w-3 stroke-[3]" />
                      </div>
                    )}
                    {isActive && (
                      <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/20 border border-primary/40 relative">
                        <span className="absolute h-2.5 w-2.5 rounded-full bg-primary animate-ping" />
                        <span className="relative h-2 w-2 rounded-full bg-primary" />
                      </div>
                    )}
                    {isPending && (
                      <Circle className="h-4.5 w-4.5 text-muted-foreground/30 stroke-[2.5]" />
                    )}
                  </div>

                  {/* Stage title */}
                  <span
                    className={cn(
                      "font-medium transition-colors",
                      isCompleted && "text-muted-foreground line-through decoration-muted-foreground/30",
                      isActive && "text-foreground font-bold",
                      isPending && "text-muted-foreground/50"
                    )}
                  >
                    {stage.name}
                  </span>
                </div>

                {/* Stage ETA / Badge status */}
                {isActive && stage.eta && (
                  <span className="text-[10px] font-semibold text-primary-foreground bg-primary/10 px-1.5 py-0.5 rounded">
                    {stage.eta}
                  </span>
                )}
                {isCompleted && (
                  <span className="text-[10px] font-bold text-success uppercase tracking-wider">
                    Done
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
