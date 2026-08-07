"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { BookOpen, AlertTriangle, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { useProject, useProjectOutputs } from "@/hooks/use-projects";
import { ApiError } from "@/services/api-client";
import { useSetBreadcrumbLabel } from "@/components/layout/breadcrumb-context";
import type { ProjectOutputStatus, ProjectStatus, ProjectType } from "@/types/projects";

const PROJECT_STATUS_LABELS: Record<ProjectStatus, { label: string; variant: "default" | "secondary" | "success" | "warning" | "outline" }> = {
  planning: { label: "Planning", variant: "outline" },
  active: { label: "Active", variant: "secondary" },
  in_review: { label: "In review", variant: "warning" },
  completed: { label: "Completed", variant: "success" },
  archived: { label: "Archived", variant: "outline" },
};

const TYPE_LABELS: Record<ProjectType, string> = {
  podcast: "Podcast",
  article: "Article",
  newsletter: "Newsletter",
  research_brief: "Research Brief",
  twitter_thread: "Twitter Thread",
  custom: "Custom",
};

const OUTPUT_STATUS_LABELS: Record<ProjectOutputStatus, { label: string; variant: "default" | "secondary" | "success" | "warning" | "outline" }> = {
  draft: { label: "Draft", variant: "outline" },
  generating: { label: "Generating", variant: "warning" },
  ready: { label: "Ready", variant: "secondary" },
  published: { label: "Published", variant: "success" },
  failed: { label: "Failed", variant: "outline" },
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatRelative(iso: string): string {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;
  return formatDate(iso);
}

import { useRouter } from "next/navigation";
import { ProjectWorkspace } from "@/components/projects/project-workspace";

export default function ProjectDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();

  const {
    data: project,
    isLoading,
    isError,
    error,
  } = useProject(id);

  // Register project name as navbar breadcrumb label
  const setBreadcrumbLabel = useSetBreadcrumbLabel();
  React.useEffect(() => {
    if (project?.name) {
      setBreadcrumbLabel(`/dashboard/projects/${id}`, project.name);
    }
  }, [project?.name, id, setBreadcrumbLabel]);

  // Route podcast projects directly to AI Studio
  React.useEffect(() => {
    if (project?.type === "podcast") {
      router.replace("/dashboard/studio");
    }
  }, [project?.type, router]);

  if (isLoading) {
    return (
      <div className="w-full px-6 md:px-10 py-8 space-y-6">
        <div className="flex gap-2">
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-6 w-28 rounded-full" />
        </div>
        <Skeleton className="w-full h-40 rounded-xl" />
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className={`h-14 rounded-lg ${i % 2 === 0 ? "w-full" : "w-4/5"}`} />
          ))}
        </div>
      </div>
    );
  }

  const is404 = error instanceof ApiError && error.status === 404;

  if (isError && !is404) {
    return (
      <div className="w-full px-6 md:px-10 py-8 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4 text-center max-w-sm">
          <AlertTriangle className="h-12 w-12 text-destructive/60" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-foreground">Couldn&apos;t load this project</h2>
            <p className="text-sm text-muted-foreground">
              {error instanceof ApiError ? error.message : "Something went wrong while fetching this project."}
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard">Back to Dashboard</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (is404 || !project) {
    return (
      <div className="w-full px-6 md:px-10 py-8 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4 text-center max-w-sm">
          <BookOpen className="h-12 w-12 text-muted-foreground/50" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-foreground">Project not found</h2>
            <p className="text-sm text-muted-foreground">
              This project may have been deleted or the link is incorrect.
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard">Back to Dashboard</Link>
          </Button>
        </div>
      </div>
    );
  }

  // If podcast, we already triggered redirection in useEffect, show loader in the meantime
  if (project.type === "podcast") {
    return (
      <div className="w-full px-6 md:px-10 py-8 space-y-6">
        <Skeleton className="w-full h-40 rounded-xl" />
      </div>
    );
  }

  return <ProjectWorkspace project={project} />;
}