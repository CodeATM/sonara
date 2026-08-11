"use client";

import * as React from "react";
import { FolderPlus } from "lucide-react";
import { ProjectCard } from "@/components/dashboard/collections/project-card";
import type { CollectionProjectItem } from "@/lib/mock-dashboard-data";

export interface CollectionProjectsProps {
  projects: CollectionProjectItem[];
  onCreateProject: () => void;
}

export function CollectionProjects({
  projects,
  onCreateProject,
}: CollectionProjectsProps) {
  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold text-foreground">Projects</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 items-start gap-4">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}

        {/* New Project dashed card — mirrors the "+ New Collection" card */}
        <button
          onClick={onCreateProject}
          className="group flex flex-col items-center justify-center border-2 border-dashed border-border/40 hover:border-primary/50 bg-secondary/[0.04] dark:bg-neutral-900/[0.02] hover:bg-primary/[0.01] rounded-xl p-8 min-h-[300px] text-center cursor-pointer transition-all duration-300"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary/80 group-hover:bg-primary/10 text-muted-foreground group-hover:text-primary mb-4 transition-all duration-300 group-hover:scale-105 border border-border/20">
            <FolderPlus className="h-6 w-6 stroke-[2]" />
          </div>
          <h5 className="font-bold text-sm text-foreground transition-colors group-hover:text-primary">
            New Project
          </h5>
          <p className="text-xs text-muted-foreground max-w-[210px] mt-1.5 leading-relaxed">
            Turn this collection into a podcast, article, or other output.
          </p>
        </button>
      </div>
    </section>
  );
}
