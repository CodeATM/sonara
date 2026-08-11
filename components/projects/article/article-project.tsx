"use client";

import * as React from "react";
import type { Project } from "@/types/projects";
import type { Article, ArticleDraft } from "@/types/articles";
import { useCollectionDetail } from "@/hooks/use-collections";
import { useArticle, useCreateArticle } from "@/hooks/use-article";
import { emptyDraft } from "@/lib/article/convert";
import { ArticleGenerationConfig } from "./article-generation-config";
import { ArticleGenerationState } from "./article-generation-state";
import { ArticleRegenerateRunner } from "./article-regenerate-runner";
import { ArticleEditor } from "./article-editor";
import { ArticlePreview } from "./article-preview";

export type ArticleStep = "config" | "generating" | "regenerating" | "editor" | "preview";

export interface GenerationConfigValues {
  primaryGoal: string;
  targetAudience: string;
  toneProfessional: number;
  toneConcise: number;
  targetLength: "short" | "medium" | "long";
}

const DEFAULT_CONFIG: GenerationConfigValues = {
  primaryGoal: "Explain & Educate",
  targetAudience: "Technical (Developers, Engineers)",
  toneProfessional: 50,
  toneConcise: 50,
  targetLength: "medium",
};

export function ArticleProject({
  project,
  regenerate = false,
}: {
  project: Project;
  regenerate?: boolean;
}) {
  const [step, setStep] = React.useState<ArticleStep>("config");
  const [configValues, setConfigValues] = React.useState<GenerationConfigValues>(DEFAULT_CONFIG);
  const [draft, setDraft] = React.useState<ArticleDraft | null>(null);
  const [currentArticle, setCurrentArticle] = React.useState<Article | null>(null);
  const [focusMode, setFocusMode] = React.useState<boolean>(false);

  // Fetch the source collection details + the project's current draft row.
  const { data: collectionDetail, isLoading: isCollectionLoading } = useCollectionDetail(
    project.collectionId
  );
  const { data: article, isLoading: isArticleLoading } = useArticle(project.publicId);
  const createArticleMutation = useCreateArticle(project.publicId);

  const collection = collectionDetail?.collection;
  const tweets = collectionDetail?.items || [];

  // Keep the editor's article prop in sync with the query cache (autosave
  // writes the saved row back; a 409 conflict triggers a refetch).
  React.useEffect(() => {
    if (article) setCurrentArticle(article);
  }, [article]);

  // If a draft already exists, jump straight into the editor on first load.
  // When `regenerate` is true, rewrite the content via the backend-owned
  // `/article/regenerate` endpoint (reuses stored plan + intent + sources,
  // preserves version history). Only when there is no provenance generation to
  // reuse does it fall back to the full wizard.
  const bootstrappedRef = React.useRef(false);
  React.useEffect(() => {
    if (bootstrappedRef.current) return;
    if (isArticleLoading) return;
    if (regenerate && isCollectionLoading) return;
    bootstrappedRef.current = true;

    if (regenerate) {
      setStep(article?.generationId ? "regenerating" : "generating");
      return;
    }

    if (article?.content) {
      setCurrentArticle(article);
      setDraft(article.content);
      setStep("editor");
    }
  }, [article, isArticleLoading, regenerate, isCollectionLoading]);

  const handleStartManual = React.useCallback(async () => {
    const created = await createArticleMutation.mutateAsync(emptyDraft(project.name));
    setCurrentArticle(created);
    setDraft(created.content ?? emptyDraft(created.title ?? project.name));
    setStep("editor");
  }, [createArticleMutation, project.name]);

  const handleGenerate = (values: GenerationConfigValues) => {
    setConfigValues(values);
    setStep("generating");
  };

  const handleGenerationComplete = React.useCallback((generated: Article) => {
    setCurrentArticle(generated);
    setDraft(generated.content);
    setStep("editor");
  }, []);

  const loading = isCollectionLoading || (isArticleLoading && !article);

  if (loading) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <div className="h-8 w-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        <span className="text-sm text-muted-foreground font-semibold">Loading project workspace...</span>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative flex flex-col">
      {step === "config" && (
        <ArticleGenerationConfig
          project={project}
          collection={collection}
          onStartManual={handleStartManual}
          onGenerate={handleGenerate}
        />
      )}

      {step === "generating" && (
        <ArticleGenerationState
          project={project}
          collection={collection}
          tweets={tweets}
          configValues={configValues}
          onComplete={handleGenerationComplete}
        />
      )}

      {step === "regenerating" && (
        <ArticleRegenerateRunner project={project} onDone={handleGenerationComplete} />
      )}

      {step === "editor" && currentArticle && (
        <ArticleEditor
          project={project}
          collection={collection}
          tweets={tweets}
          article={currentArticle}
          draft={draft}
          onDraftChange={setDraft}
          focusMode={focusMode}
          onFocusModeChange={setFocusMode}
          onPreviewToggle={() => setStep("preview")}
        />
      )}

      {step === "preview" && (
        <ArticlePreview
          project={project}
          collection={collection}
          tweets={tweets}
          draft={draft ?? currentArticle?.content ?? emptyDraft(project.name)}
          onBackToEditor={() => setStep("editor")}
        />
      )}
    </div>
  );
}
