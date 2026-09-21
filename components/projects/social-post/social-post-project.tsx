"use client";

import * as React from "react";
import type { Project } from "@/types/projects";
import { PageContainer } from "@/components/layout/page-container";
import { ProjectStatusActions } from "@/components/projects/project-status-actions";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, Share2 } from "lucide-react";

export function SocialPostProject({ project }: { project: Project }) {
  return (
    <PageContainer
      title={project.name}
      description="Plan and publish multi-platform social media announcements and updates."
      action={
        <div className="flex items-center gap-3">
          <ProjectStatusActions project={project} />
          <div className="hidden sm:block h-5 w-px bg-border/40" />
          <Button asChild variant="outline">
            <Link href="/dashboard/projects" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Projects
            </Link>
          </Button>
        </div>
      }
    >
      <div className="flex flex-col items-center justify-center border border-dashed border-border/60 rounded-2xl p-16 text-center bg-card">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4">
          <Share2 className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-bold text-foreground">Social Post Planner</h3>
        <p className="text-sm text-muted-foreground max-w-sm mt-1 mb-6">
          Coordinate content snippets and schedule updates targeting major platforms.
        </p>
        <Button className="bg-primary text-primary-foreground font-semibold px-5 rounded-lg">
          Plan Social Post
        </Button>
      </div>
    </PageContainer>
  );
}
