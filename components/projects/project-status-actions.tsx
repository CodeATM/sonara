"use client";

import * as React from "react";
import { CheckCircle2, Archive, RotateCcw, ChevronDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  useArchiveProject,
  useCompleteProject,
  useReopenProject,
} from "@/hooks/use-projects";
import type { Project } from "@/types/projects";

/**
 * Per-project lifecycle control rendered on every project page: mark the
 * project complete (post-generation), archive it, or reopen an archived or
 * completed project. Backed by the dedicated `POST /api/projects/:id`
 * lifecycle endpoints (complete / archive / reopen).
 */
export function ProjectStatusActions({
  project,
  className,
}: {
  project: Project;
  className?: string;
}) {
  const complete = useCompleteProject(project.publicId);
  const archive = useArchiveProject(project.publicId);
  const reopen = useReopenProject(project.publicId);

  const pending = complete.isPending || archive.isPending || reopen.isPending;

  const primaryLabel =
    project.status === "completed"
      ? "Completed"
      : project.status === "archived"
        ? "Archived"
        : "Mark as Complete";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          size="sm"
          variant="ghost"
          disabled={pending}
          className={`h-9 font-semibold text-xs text-foreground rounded-lg gap-1.5 cursor-pointer shrink-0 ${className ?? ""}`}
        >
          {pending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5" />
          )}
          {primaryLabel}
          <ChevronDown className="h-3 w-3 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52 font-sans text-xs">
        <DropdownMenuItem
          onClick={() => complete.mutate()}
          disabled={pending || project.status === "completed" || project.status === "archived"}
          className="gap-2"
        >
          {complete.isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5" />
          )}
          Mark as complete
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => archive.mutate()}
          disabled={pending || project.status === "archived"}
          className="gap-2"
        >
          {archive.isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Archive className="h-3.5 w-3.5" />
          )}
          Archive project
        </DropdownMenuItem>
        {(project.status === "archived" || project.status === "completed") && (
          <DropdownMenuItem
            onClick={() => reopen.mutate()}
            disabled={pending}
            className="gap-2"
          >
            {reopen.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RotateCcw className="h-3.5 w-3.5" />
            )}
            Reopen project
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}