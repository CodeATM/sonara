"use client";

import type { Project } from "@/types/projects";
import { PodcastStudio } from "../podcast-studio/podcast-studio";

/**
 * Podcast Project — v2 Studio only.
 *
 * Legacy v1 flow (config → generation → editor/preview) has been removed.
 * Every script row is now handled by the Studio, which reads the canonical
 * `content.version` internally.
 */
export function PodcastProject({
  project,
}: {
  project: Project;
  /** @deprecated Retained for the shared ProjectRendererProps interface. */
  regenerate?: boolean;
}) {
  return <PodcastStudio project={project} />;
}
