"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { BookOpen, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useProject } from "@/hooks/use-projects";
import { ApiError } from "@/services/api-client";
import { useSetBreadcrumbLabel } from "@/components/layout/breadcrumb-context";

import { ProjectWorkspace } from "@/components/projects/project-workspace";

export default function ProjectDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const searchParams = useSearchParams();
  const regenerate = searchParams?.get("regenerate") === "1";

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

  return <ProjectWorkspace project={project} regenerate={regenerate} />;
}