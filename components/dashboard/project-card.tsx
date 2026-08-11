"use client";

import * as React from "react";
import { RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ProjectItem } from "@/lib/mock-dashboard-data";
import { cn } from "@/lib/utils";

export interface ProjectCardProps {
  project: ProjectItem;
  onAction?: (project: ProjectItem) => void;
  onRegenerate?: (project: ProjectItem) => void;
}

export function ProjectCard({ project, onAction, onRegenerate }: ProjectCardProps) {
  const isReady = project.tag === "READY";

  // Compute colors for the badge based on status
  const badgeClasses = cn(
    "text-[9px] font-bold px-2 py-0.5 rounded tracking-wider uppercase border-0",
    project.tag === "READY" && "bg-success/15 text-success hover:bg-success/20",
    project.tag === "DRAFTING" && "bg-primary/15 text-primary-foreground hover:bg-primary/20",
    project.tag === "PLANNING" && "bg-secondary text-muted-foreground hover:bg-secondary/80"
  );

  // Compute color for the progress bar based on status
  const progressIndicatorClass = cn(
    isReady ? "bg-success" : "bg-primary"
  );

  return (
    <Card className="group flex flex-col justify-between overflow-hidden border-border/40 bg-card p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-border/80 hover:shadow-md">
      <CardContent className="p-0 flex flex-col h-full justify-between gap-5">
        
        {/* Top Tag & Info */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Badge className={badgeClasses}>
              {project.tag}
            </Badge>
          </div>

          <div className="space-y-1">
            <h4 className="font-semibold text-base text-foreground line-clamp-1 group-hover:text-primary transition-colors">
              {project.title}
            </h4>
            <p className="text-xs text-muted-foreground font-medium">
              {project.tweetsCount} Tweets &bull; {project.durationEst}
            </p>
          </div>
        </div>

        {/* Progress block */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-muted-foreground">{project.stageName}</span>
            <span className="text-foreground">{project.progress}%</span>
          </div>
          <Progress
            value={project.progress}
            className="h-1 bg-secondary/50"
            indicatorClassName={progressIndicatorClass}
          />
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-border/10 pt-4 mt-1">
          <span className="text-[11px] font-medium text-muted-foreground">
            {project.relativeTime}
          </span>
          <div className="flex items-center gap-2">
            {onRegenerate && (
              <Button
                onClick={() => onRegenerate(project)}
                size="sm"
                variant="ghost"
                className="h-8 rounded-md px-2 text-muted-foreground hover:text-foreground hover:bg-accent/40 cursor-pointer"
                title="Regenerate from collection"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </Button>
            )}
            <Button
              onClick={() => onAction?.(project)}
              size="sm"
              variant={isReady ? "default" : "outline"}
              className={cn(
                "h-8 rounded-md font-semibold text-xs px-3 cursor-pointer",
                isReady
                  ? "bg-primary text-primary-foreground hover:bg-primary/95"
                  : "border-border hover:bg-accent/40 bg-transparent text-foreground"
              )}
            >
              {isReady ? "Review" : "Continue"}
            </Button>
          </div>
        </div>

      </CardContent>
    </Card>
  );
}
