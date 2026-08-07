import type { PaginationMeta } from "@/types/common";

/** Project output kinds, mirroring the server `ProjectType` enum. */
export type ProjectType =
  | "podcast"
  | "article"
  | "newsletter"
  | "research_brief"
  | "twitter_thread"
  | "custom";

/** Project lifecycle states, mirroring the server `ProjectStatus` enum. */
export type ProjectStatus =
  | "planning"
  | "active"
  | "in_review"
  | "completed"
  | "archived";

/** A project as returned by `GET /api/collections/:id/projects`. */
export interface ProjectCollection {
  id: string;
  name: string;
}

export interface Project {
  id: string;
  publicId: string;
  userId: string;
  collectionId: string;
  collection: ProjectCollection | null;
  name: string;
  type: ProjectType;
  status: ProjectStatus;
  metadata: Record<string, unknown> | null;
  outputCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectListParams {
  collectionId?: string;
  status?: ProjectStatus;
  page?: number;
  limit?: number;
  sort?: "updated" | "created" | "alpha";
}

export interface ProjectListResult {
  items: Project[];
  pagination: PaginationMeta;
}

export interface CollectionProjectsResult {
  collectionId: string;
  items: Project[];
}

export interface ProjectCreatePayload {
  collectionId: string;
  name: string;
  type?: ProjectType;
}

export interface ProjectUpdatePayload {
  name?: string;
  type?: ProjectType;
  status?: ProjectStatus;
  metadata?: Record<string, unknown>;
}

/** Artifact kinds produced by a Project, mirroring the server `OutputType` enum. */
export type ProjectOutputType =
  | "podcast"
  | "article"
  | "newsletter"
  | "thread"
  | "pdf"
  | "presentation"
  | "custom";

/** Artifact lifecycle states, mirroring the server `OutputStatus` enum. */
export type ProjectOutputStatus =
  | "draft"
  | "generating"
  | "ready"
  | "published"
  | "failed";

/** An output as returned by `GET /api/projects/:projectId/outputs`. */
export interface ProjectOutput {
  id: string;
  userId: string;
  projectId: string;
  type: ProjectOutputType;
  status: ProjectOutputStatus;
  title: string | null;
  content: unknown | null;
  metadata: Record<string, unknown> | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
