"use client";

import * as React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ProjectCard } from "./project-card";
import { ProjectItem } from "@/lib/mock-dashboard-data";

export interface ContinueWorkingProps {
  projects: ProjectItem[];
  onProjectAction?: (project: ProjectItem) => void;
  onProjectRegenerate?: (project: ProjectItem) => void;
  onNewProject?: () => void;
}

export function ContinueWorking({
  projects,
  onProjectAction,
  onProjectRegenerate,
  onNewProject,
}: ContinueWorkingProps) {
  return (
    <div className="space-y-4">
      {/* Header Row */}
      <div className="flex items-end justify-between">
        <h2 className="text-xl font-bold tracking-tight text-foreground">
          Continue Working
        </h2>
        <Link
          href="/dashboard/projects"
          className="text-xs font-semibold text-primary hover:text-primary/80 transition-colors"
        >
          View All Projects
        </Link>
      </div>

      {/* Grid wrapper */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {projects.map((proj) => (
          <ProjectCard
            key={proj.id}
            project={proj}
            onAction={onProjectAction}
            onRegenerate={onProjectRegenerate}
          />
        ))}

        {/* Start New Project card */}
        <button
          onClick={onNewProject}
          className="group flex flex-col items-center justify-center min-h-[195px] rounded-xl border border-dashed border-border/60 bg-transparent p-6 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-secondary/10 cursor-pointer"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary/50 border border-border/20 text-muted-foreground transition-all duration-200 group-hover:bg-primary/10 group-hover:text-primary group-hover:border-primary/20">
            <Plus className="h-5 w-5" />
          </div>
          <span className="mt-3.5 text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
            Start New Project
          </span>
        </button>
      </div>
    </div>
  );
}
