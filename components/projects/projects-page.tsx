"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  AlignLeft,
  Mail,
  Mic2,
  Database,
  Clock,
  MoreHorizontal,
  LayoutGrid,
  List,
  Plus,
  Search,
  ChevronDown,
  Loader2,
  AlertTriangle,
  FolderOpen,
  Sparkles,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useProjects } from "@/hooks/use-projects";
import { useCollections } from "@/hooks/use-collections";
import { NewProjectDialog } from "./new-project-dialog";
import type { Project, ProjectStatus, ProjectType } from "@/types/projects";

// ─── Type meta ────────────────────────────────────────────────────────────────

interface TypeMeta {
  label: string;
  icon: React.ElementType;
  iconClass: string;
  badgeClass: string;
}

const TYPE_META: Record<ProjectType, TypeMeta> = {
  article: {
    label: "Article",
    icon: FileText,
    iconClass: "text-blue-400",
    badgeClass: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  },
  twitter_thread: {
    label: "Thread",
    icon: AlignLeft,
    iconClass: "text-amber-400",
    badgeClass: "text-amber-400 bg-amber-400/10 border-amber-400/20",
  },
  newsletter: {
    label: "Newsletter",
    icon: Mail,
    iconClass: "text-purple-400",
    badgeClass: "text-purple-400 bg-purple-400/10 border-purple-400/20",
  },
  podcast: {
    label: "Podcast",
    icon: Mic2,
    iconClass: "text-emerald-400",
    badgeClass: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
  },
  research_brief: {
    label: "Research Brief",
    icon: FileText,
    iconClass: "text-sky-400",
    badgeClass: "text-sky-400 bg-sky-400/10 border-sky-400/20",
  },
  custom: {
    label: "Custom",
    icon: Sparkles,
    iconClass: "text-muted-foreground",
    badgeClass: "text-muted-foreground bg-secondary/40 border-border/20",
  },
};

// ─── Status meta ──────────────────────────────────────────────────────────────

interface StatusMeta {
  label: string;
  badgeVariant: "outline" | "secondary" | "success" | "warning" | "default";
  dotClass: string;
}

const STATUS_META: Record<ProjectStatus, StatusMeta> = {
  planning: { label: "Draft", badgeVariant: "outline", dotClass: "bg-muted-foreground" },
  active: { label: "In Progress", badgeVariant: "warning", dotClass: "bg-warning" },
  in_review: { label: "In Review", badgeVariant: "secondary", dotClass: "bg-primary" },
  completed: { label: "Published", badgeVariant: "success", dotClass: "bg-success" },
  archived: { label: "Archived", badgeVariant: "outline", dotClass: "bg-muted-foreground/50" },
};

// ─── Relative time ────────────────────────────────────────────────────────────

function relativeTime(iso: string): string {
  const secs = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (secs < 60) return "just now";
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

// ─── Collection name lookup map ───────────────────────────────────────────────

function useCollectionMap() {
  const { data } = useCollections({ limit: 200 });
  return React.useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of data?.items ?? []) {
      map[c.id] = c.name;
    }
    return map;
  }, [data?.items]);
}

// ─── Filter / sort state ──────────────────────────────────────────────────────

type SortOption = "updated" | "created" | "alpha";
type ViewMode = "grid" | "list";
type StatusFilter = ProjectStatus | "all";
type TypeFilter = ProjectType | "all";

// ─── Project card ─────────────────────────────────────────────────────────────

interface ProjectCardItemProps {
  project: Project;
  collectionName: string | undefined;
  viewMode: ViewMode;
  onOpen: (project: Project) => void;
}

function ProjectCardItem({ project, collectionName, viewMode, onOpen }: ProjectCardItemProps) {
  const router = useRouter();
  const meta = TYPE_META[project.type] ?? TYPE_META.custom;
  const status = STATUS_META[project.status] ?? STATUS_META.planning;
  const Icon = meta.icon;

  const isMostRecent =
    Date.now() - new Date(project.updatedAt).getTime() < 60 * 60 * 1000; // <1h

  if (viewMode === "list") {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpen(project)}
        onKeyDown={(e) => e.key === "Enter" && onOpen(project)}
        className="flex items-center gap-4 px-4 py-3 rounded-xl border border-border/20 bg-card hover:border-border/50 hover:bg-card/80 transition-all cursor-pointer group"
      >
        {/* Type icon */}
        <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center border shrink-0", meta.badgeClass)}>
          <Icon className="h-4 w-4" />
        </div>

        {/* Title + collection */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
            {project.name}
          </p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <Database className="h-3 w-3 text-muted-foreground/60 shrink-0" />
            <span className="text-[11px] text-muted-foreground truncate">
              {collectionName ?? "—"}
            </span>
          </div>
        </div>

        {/* Type badge */}
        <div className={cn("hidden sm:flex items-center gap-1 border rounded-md px-2 py-0.5 shrink-0", meta.badgeClass)}>
          <Icon className="h-3 w-3" />
          <span className="text-[11px] font-semibold">{meta.label}</span>
        </div>

        {/* Status badge */}
        <Badge variant={status.badgeVariant} className="hidden md:flex text-[11px] font-semibold shrink-0">
          {status.label}
        </Badge>

        {/* Time */}
        <div className="hidden lg:flex items-center gap-1 text-[11px] text-muted-foreground shrink-0">
          <Clock className="h-3 w-3 opacity-60" />
          {relativeTime(project.updatedAt)}
        </div>

        {/* Actions */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44 font-sans text-xs">
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onOpen(project); }}>
              Open project
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                router.push(
                  `/dashboard/projects/${project.publicId ?? project.id}?regenerate=1`
                );
              }}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Regenerate
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                router.push(`/dashboard/collections/${project.collection?.id ?? project.collectionId}`);
              }}
            >
              View collection
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  }

  // Grid card
  return (
    <Card
      role="button"
      tabIndex={0}
      onClick={() => onOpen(project)}
      onKeyDown={(e) => e.key === "Enter" && onOpen(project)}
      className="group flex flex-col border-border/20 bg-card hover:border-border/50 hover:bg-card/80 transition-all cursor-pointer shadow-none overflow-hidden"
    >
      <CardContent className="flex flex-col gap-0 p-0 h-full">
        {/* Top stripe */}
        <div className="flex items-center justify-between px-4 pt-4 pb-3">
          <div className={cn("flex items-center gap-1.5 border rounded-md px-2 py-1", meta.badgeClass)}>
            <Icon className="h-3 w-3" />
            <span className="text-[11px] font-semibold">{meta.label}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Badge variant={status.badgeVariant} className="text-[11px] font-semibold">
              {status.label}
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44 font-sans text-xs">
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onOpen(project); }}>
                  Open project
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    router.push(
                      `/dashboard/projects/${project.publicId ?? project.id}?regenerate=1`
                    );
                  }}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Regenerate
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    router.push(`/dashboard/collections/${project.collection?.id ?? project.collectionId}`);
                  }}
                >
                  View collection
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 px-4 pb-4 space-y-3">
          <h3 className="font-bold text-sm text-foreground leading-snug line-clamp-2 group-hover:text-primary transition-colors">
            {project.name}
          </h3>

          {/* Collection */}
          <div className="flex items-center gap-1.5">
            <Database className="h-3 w-3 text-muted-foreground/60 shrink-0" />
            <span className="text-[11px] text-muted-foreground truncate">
              {collectionName ?? "—"}
            </span>
          </div>

          {/* Type-specific metadata */}
          <ProjectTypeMeta project={project} />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-border/10 px-4 py-2.5">
          <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <Clock className="h-3 w-3 opacity-60" />
            {relativeTime(project.updatedAt)}
          </div>
          {isMostRecent && (
            <span className="text-[10px] font-bold text-primary uppercase tracking-wider">
              Resume →
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Type-specific metadata row
function ProjectTypeMeta({ project }: { project: Project }) {
  if (project.type === "article") {
    const wordCount = (project.metadata?.wordCount as number) ?? null;
    if (wordCount) {
      return (
        <p className="text-[11px] text-muted-foreground font-medium">
          {wordCount.toLocaleString()} words
        </p>
      );
    }
  }
  if (project.type === "twitter_thread") {
    const posts = (project.metadata?.postCount as number) ?? project.outputCount ?? null;
    if (posts) {
      return (
        <p className="text-[11px] text-muted-foreground font-medium">
          {posts} {posts === 1 ? "post" : "posts"}
        </p>
      );
    }
  }
  if (project.type === "newsletter") {
    const subs = (project.metadata?.subscriberCount as number) ?? null;
    if (subs) {
      return (
        <p className="text-[11px] text-muted-foreground font-medium">
          {subs.toLocaleString()} subs
        </p>
      );
    }
  }
  if (project.type === "podcast") {
    const duration = (project.metadata?.duration as string) ?? null;
    if (duration) {
      return (
        <p className="text-[11px] text-muted-foreground font-medium">
          {duration} duration
        </p>
      );
    }
  }
  if (project.outputCount > 0) {
    return (
      <p className="text-[11px] text-muted-foreground font-medium">
        {project.outputCount} {project.outputCount === 1 ? "output" : "outputs"}
      </p>
    );
  }
  return null;
}

// ─── Skeleton loading ─────────────────────────────────────────────────────────

function ProjectsGridSkeleton({ viewMode }: { viewMode: ViewMode }) {
  if (viewMode === "list") {
    return (
      <div className="space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full rounded-xl" />
        ))}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-44 w-full rounded-xl" />
      ))}
    </div>
  );
}

// ─── Continue-working hero card ────────────────────────────────────────────────

function ContinueWorkingCard({
  project,
  collectionName,
  onOpen,
}: {
  project: Project;
  collectionName: string | undefined;
  onOpen: (p: Project) => void;
}) {
  const meta = TYPE_META[project.type] ?? TYPE_META.custom;
  const Icon = meta.icon;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpen(project)}
      onKeyDown={(e) => e.key === "Enter" && onOpen(project)}
      className="flex items-center justify-between gap-4 px-5 py-5 rounded-xl border border-border/30 bg-card hover:border-border/60 transition-all cursor-pointer group"
    >
      <div className="flex items-start gap-3 min-w-0">
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <div className={cn("flex items-center gap-1.5 border rounded-md px-2 py-0.5", meta.badgeClass)}>
              <Icon className="h-3 w-3" />
              <span className="text-[11px] font-semibold">{meta.label}</span>
            </div>
            <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Clock className="h-3 w-3 opacity-60" />
              Updated {relativeTime(project.updatedAt)}
            </div>
          </div>
          <h2 className="font-bold text-lg text-foreground leading-snug group-hover:text-primary transition-colors line-clamp-1">
            {project.name}
          </h2>
          <div className="flex items-center gap-1.5">
            <Database className="h-3.5 w-3.5 text-muted-foreground/60 shrink-0" />
            <span className="text-xs text-muted-foreground">
              Source: {collectionName ?? "—"}
            </span>
          </div>
        </div>
      </div>
      <Button
        size="sm"
        className="h-9 font-bold text-xs bg-card border border-border/40 text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all shrink-0 gap-1.5"
        onClick={(e) => { e.stopPropagation(); onOpen(project); }}
      >
        Resume →
      </Button>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export function ProjectsPage() {
  const router = useRouter();
  const [search, setSearch] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState<TypeFilter>("all");
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("all");
  const [sort, setSort] = React.useState<SortOption>("updated");
  const [viewMode, setViewMode] = React.useState<ViewMode>("grid");
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);

  const queryParams = React.useMemo(() => ({
    status: statusFilter !== "all" ? statusFilter : undefined,
    sort,
    limit: 100,
  }), [statusFilter, sort]);

  const { data, isLoading, isError, error } = useProjects(queryParams);
  const collectionMap = useCollectionMap();

  // Client-side type filter + search (API may not support type filter yet)
  const filteredProjects = React.useMemo(() => {
    let items = data?.items ?? [];
    if (typeFilter !== "all") {
      items = items.filter((p) => p.type === typeFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.collection?.name ?? collectionMap[p.collectionId] ?? "").toLowerCase().includes(q),
      );
    }
    return items;
  }, [data?.items, typeFilter, search, collectionMap]);

  // Most recently updated project for the "continue working" hero
  const continueProject = React.useMemo(() => {
    if (!data?.items?.length) return null;
    return [...data.items].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    )[0];
  }, [data?.items]);

  // Status tab counts
  const allCount = data?.items?.length ?? 0;
  const draftsCount = data?.items?.filter((p) => p.status === "planning").length ?? 0;
  const inProgressCount = data?.items?.filter(
    (p) => p.status === "active" || p.status === "in_review",
  ).length ?? 0;
  const publishedCount = data?.items?.filter((p) => p.status === "completed").length ?? 0;

  function handleOpenProject(project: Project) {
    router.push(`/dashboard/projects/${project.publicId ?? project.id}`);
  }

  const SORT_LABELS: Record<SortOption, string> = {
    updated: "Recently Updated",
    created: "Date Created",
    alpha: "Alphabetical",
  };

  const TYPE_FILTER_OPTIONS: { value: TypeFilter; label: string }[] = [
    { value: "all", label: "All Types" },
    { value: "article", label: "Article" },
    { value: "twitter_thread", label: "Thread" },
    { value: "newsletter", label: "Newsletter" },
    { value: "podcast", label: "Podcast" },
  ];

  const STATUS_FILTER_OPTIONS: { value: StatusFilter; label: string }[] = [
    { value: "all", label: "All Statuses" },
    { value: "planning", label: "Draft" },
    { value: "active", label: "In Progress" },
    { value: "in_review", label: "In Review" },
    { value: "completed", label: "Published" },
    { value: "archived", label: "Archived" },
  ];

  const STATUS_TAB_ITEMS = [
    { label: "All Projects", count: allCount, filter: "all" as StatusFilter },
    { label: "Drafts", count: draftsCount, filter: "planning" as StatusFilter },
    { label: "In Progress", count: inProgressCount, filter: "active" as StatusFilter },
    { label: "Published", count: publishedCount, filter: "completed" as StatusFilter },
  ];

  return (
    <div className="w-full px-6 md:px-10 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Projects
          </h1>
          <p className="text-sm text-muted-foreground">
            Turn your curated research into something worth publishing.
          </p>
        </div>
        <Button
          onClick={() => setIsDialogOpen(true)}
          className="h-9 gap-1.5 font-semibold text-sm bg-primary text-primary-foreground hover:bg-primary/90 shrink-0"
        >
          <Plus className="h-4 w-4" />
          New Project
        </Button>
      </div>

      {/* Status tabs */}
      {!isLoading && !isError && (
        <div className="flex items-center gap-0 border-b border-border/30 overflow-x-auto">
          {STATUS_TAB_ITEMS.map(({ label, count, filter }) => (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter)}
              className={cn(
                "flex items-center gap-1.5 px-4 py-2 text-sm font-semibold border-b-2 transition-all whitespace-nowrap cursor-pointer",
                statusFilter === filter
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:border-border/60",
              )}
            >
              {label}
              {count > 0 && (
                <span className={cn(
                  "text-[11px] font-bold px-1.5 py-0.5 rounded-md",
                  statusFilter === filter
                    ? "bg-primary/15 text-primary"
                    : "bg-secondary/50 text-muted-foreground",
                )}>
                  {count}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Toolbar */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Search */}
        <div className="relative flex-1 min-w-[180px] max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/60 pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter projects..."
            className="pl-9 h-9 text-sm bg-secondary/20 border-border/30 focus-visible:ring-primary/30"
          />
        </div>

        {/* Type filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-9 gap-1.5 text-sm font-medium border-border/30 bg-secondary/10 text-foreground hover:bg-secondary/30"
            >
              {TYPE_FILTER_OPTIONS.find((o) => o.value === typeFilter)?.label}
              <ChevronDown className="h-3.5 w-3.5 opacity-60" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-40 font-sans text-xs">
            {TYPE_FILTER_OPTIONS.map((opt) => (
              <DropdownMenuItem
                key={opt.value}
                onClick={() => setTypeFilter(opt.value)}
                className={cn(typeFilter === opt.value && "font-semibold text-primary")}
              >
                {opt.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Status filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-9 gap-1.5 text-sm font-medium border-border/30 bg-secondary/10 text-foreground hover:bg-secondary/30"
            >
              {STATUS_FILTER_OPTIONS.find((o) => o.value === statusFilter)?.label}
              <ChevronDown className="h-3.5 w-3.5 opacity-60" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-44 font-sans text-xs">
            {STATUS_FILTER_OPTIONS.map((opt) => (
              <DropdownMenuItem
                key={opt.value}
                onClick={() => setStatusFilter(opt.value)}
                className={cn(statusFilter === opt.value && "font-semibold text-primary")}
              >
                {opt.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="flex-1" />

        {/* Sort */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-9 gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              {SORT_LABELS[sort]}
              <ChevronDown className="h-3.5 w-3.5 opacity-60" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44 font-sans text-xs">
            {(Object.entries(SORT_LABELS) as [SortOption, string][]).map(([value, label]) => (
              <DropdownMenuItem
                key={value}
                onClick={() => setSort(value)}
                className={cn(sort === value && "font-semibold text-primary")}
              >
                {label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* View toggle */}
        <div className="flex border border-border/30 rounded-lg overflow-hidden">
          <button
            onClick={() => setViewMode("grid")}
            className={cn(
              "h-9 w-9 flex items-center justify-center transition-all cursor-pointer",
              viewMode === "grid"
                ? "bg-secondary/60 text-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/30",
            )}
            aria-label="Grid view"
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={cn(
              "h-9 w-9 flex items-center justify-center transition-all cursor-pointer",
              viewMode === "list"
                ? "bg-secondary/60 text-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/30",
            )}
            aria-label="List view"
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Loading */}
      {isLoading && <ProjectsGridSkeleton viewMode={viewMode} />}

      {/* Error */}
      {isError && (
        <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
          <AlertTriangle className="h-10 w-10 text-destructive/60" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-foreground">Couldn&apos;t load projects</p>
            <p className="text-xs text-muted-foreground max-w-xs">
              {error instanceof Error ? error.message : "Something went wrong."}
            </p>
          </div>
        </div>
      )}

      {/* Empty states */}
      {!isLoading && !isError && data?.items?.length === 0 && (
        <EmptyState
          icon={<FolderOpen className="h-10 w-10 text-muted-foreground/60" />}
          title="No projects yet"
          description="Create your first project by connecting a source collection and choosing a content type."
          action={
            <Button
              onClick={() => setIsDialogOpen(true)}
              className="h-9 gap-1.5 font-semibold text-sm bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="h-4 w-4" />
              New Project
            </Button>
          }
        />
      )}

      {!isLoading && !isError && (data?.items?.length ?? 0) > 0 && filteredProjects.length === 0 && (
        <EmptyState
          icon={<Search className="h-8 w-8 text-muted-foreground/60" />}
          title="No matching projects"
          description="Try adjusting your search or filters."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => { setSearch(""); setTypeFilter("all"); setStatusFilter("all"); }}
              className="font-semibold text-xs"
            >
              Clear filters
            </Button>
          }
        />
      )}

      {/* Content */}
      {!isLoading && !isError && filteredProjects.length > 0 && (
        <div className="space-y-6">
          {/* Continue working hero — only show when no active filters */}
          {continueProject && !search && typeFilter === "all" && statusFilter === "all" && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[11px] font-bold text-muted-foreground uppercase tracking-widest">
                <Clock className="h-3.5 w-3.5" />
                Continue Working
              </div>
              <ContinueWorkingCard
                project={continueProject}
                collectionName={continueProject.collection?.name ?? collectionMap[continueProject.collectionId]}
                onOpen={handleOpenProject}
              />
            </div>
          )}

          {/* Project grid / list */}
          {viewMode === "grid" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProjects.map((project) => (
                <ProjectCardItem
                  key={project.id}
                  project={project}
                  collectionName={project.collection?.name ?? collectionMap[project.collectionId]}
                  viewMode="grid"
                  onOpen={handleOpenProject}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredProjects.map((project) => (
                <ProjectCardItem
                  key={project.id}
                  project={project}
                  collectionName={project.collection?.name ?? collectionMap[project.collectionId]}
                  viewMode="list"
                  onOpen={handleOpenProject}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* New project dialog */}
      <NewProjectDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />
    </div>
  );
}
