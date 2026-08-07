"use client";

import * as React from "react";
import type { Project } from "@/types/projects";
import { useCollectionDetail } from "@/hooks/use-collections";
import { ArticleGenerationConfig } from "./article-generation-config";
import { ArticleGenerationState } from "./article-generation-state";
import { ArticleEditor } from "./article-editor";
import { ArticlePreview } from "./article-preview";

export type ArticleStep = "config" | "generating" | "editor" | "preview";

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

export function ArticleProject({ project }: { project: Project }) {
  const [step, setStep] = React.useState<ArticleStep>("config");
  const [configValues, setConfigValues] = React.useState<GenerationConfigValues>(DEFAULT_CONFIG);
  const [editorContent, setEditorContent] = React.useState<string>("");
  const [focusMode, setFocusMode] = React.useState<boolean>(false);

  // Fetch the source collection details
  const { data: collectionDetail, isLoading: isCollectionLoading } = useCollectionDetail(
    project.collectionId
  );

  const collection = collectionDetail?.collection;
  const tweets = collectionDetail?.items || [];

  const handleStartManual = () => {
    setEditorContent("<h1>Draft Title</h1><p>Start writing your article here...</p>");
    setStep("editor");
  };

  const handleGenerate = (values: GenerationConfigValues) => {
    setConfigValues(values);
    setStep("generating");
  };

  const handleGenerationComplete = (generatedHtml: string) => {
    setEditorContent(generatedHtml);
    setStep("editor");
  };

  if (isCollectionLoading) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <div className="h-8 w-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        <span className="text-sm text-muted-foreground font-semibold">Loading project workspace...</span>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen relative flex flex-col">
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

      {step === "editor" && (
        <ArticleEditor
          project={project}
          collection={collection}
          tweets={tweets}
          initialContent={editorContent}
          onContentChange={setEditorContent}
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
          content={editorContent}
          onBackToEditor={() => setStep("editor")}
        />
      )}
    </div>
  );
}
