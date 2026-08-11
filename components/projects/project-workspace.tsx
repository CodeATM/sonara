"use client";

import * as React from "react";
import type { Project } from "@/types/projects";
import { ArticleProject } from "./article/article-project";
import { ThreadProject } from "./thread/thread-project";
import { NewsletterProject } from "./newsletter/newsletter-project";
import { SocialPostProject } from "./social-post/social-post-project";
import { CustomProject } from "./custom/custom-project";
import { PodcastProject } from "./podcast/podcast-project";

// Project type renderers registry
export type ProjectRendererProps = { project: Project; regenerate?: boolean };
const PROJECT_RENDERERS: Record<string, React.ComponentType<ProjectRendererProps>> = {
  article: ArticleProject,
  twitter_thread: ThreadProject,
  newsletter: NewsletterProject,
  research_brief: CustomProject,
  custom: CustomProject,
  podcast: PodcastProject,
};

export interface ProjectWorkspaceProps {
  project: Project;
  /** When true, re-runs the generation pipeline instead of opening the editor. */
  regenerate?: boolean;
}

export function ProjectWorkspace({ project, regenerate }: ProjectWorkspaceProps) {
  // Safe lookup for type-specific renderer, fallback to Custom renderer
  const Renderer = PROJECT_RENDERERS[project.type] || CustomProject;

  return (
    <div className="w-full h-[calc(100vh-4rem)] bg-background text-foreground font-sans">
      <Renderer project={project} regenerate={regenerate} />
    </div>
  );
}
