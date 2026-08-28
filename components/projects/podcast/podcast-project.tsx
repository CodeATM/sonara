"use client";

import * as React from "react";
import type { Project } from "@/types/projects";
import type { PodcastConfig, PodcastScript, PodcastScriptResource } from "@/types/podcast-scripts";
import { useCollectionDetail } from "@/hooks/use-collections";
import { usePodcastScript } from "@/hooks/use-podcast-script";
import { PodcastGenerationConfig } from "./podcast-generation-config";
import { PodcastGenerationState } from "./podcast-generation-state";
import { PodcastScriptEditor } from "./podcast-script-editor";
import { PodcastPreview } from "./podcast-preview";
import { PodcastStudio } from "../podcast-studio/podcast-studio";

export type PodcastStep = "config" | "generating" | "editor" | "preview";

/**
 * Podcast Project dispatch — by script version.
 *
 *   - no script yet      → v2 Studio (config-first)
 *   - v2 script exists   → v2 Studio editor
 *   - v1 script exists   → legacy v1 editor/config flow (untouched)
 */
export function PodcastProject({
  project,
  regenerate = false,
}: {
  project: Project;
  regenerate?: boolean;
}) {
  const { data: scriptRow, isLoading: isScriptLoading } = usePodcastScript(project.publicId);

  // Dispatch by version once the row is known:
  //   no content   → v2 Studio (new = v2)
  //   v2 content   → v2 Studio
  //   v1 content   → legacy v1 flow (untouched)
  const contentVersion = (scriptRow?.content as { version?: string } | null)?.version;
  const isV2 = Boolean(!contentVersion || contentVersion === "v2");

  if (isScriptLoading) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <div className="h-8 w-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        <span className="text-sm text-muted-foreground font-semibold">Loading project workspace...</span>
      </div>
    );
  }

  if (isV2) {
    return <PodcastStudio project={project} />;
  }

  return <PodcastProjectV1 project={project} regenerate={regenerate} />;
}

/** The legacy v1 podcast flow (unchanged). */
function PodcastProjectV1({
  project,
  regenerate,
}: {
  project: Project;
  regenerate: boolean;
}) {
  const [step, setStep] = React.useState<PodcastStep>("config");
  const [config, setConfig] = React.useState<PodcastConfig | null>(null);
  const [script, setScript] = React.useState<PodcastScript | null>(null);
  const [currentScript, setCurrentScript] = React.useState<PodcastScriptResource | null>(null);
  const [focusMode, setFocusMode] = React.useState<boolean>(false);

  // Fetch the source collection details + the project's current script row.
  const { data: collectionDetail, isLoading: isCollectionLoading } = useCollectionDetail(
    project.collectionId
  );
  const { data: scriptRow, isLoading: isScriptLoading } = usePodcastScript(project.publicId);

  const collection = collectionDetail?.collection;
  const tweets = collectionDetail?.items || [];

  // Keep the editor's script prop in sync with the query cache (autosave
  // writes the saved row back; a 409 conflict triggers a refetch).
  React.useEffect(() => {
    if (scriptRow) setCurrentScript(scriptRow);
  }, [scriptRow]);

  // If a script already exists, jump straight into the editor on first load.
  // When `regenerate` is true, skip the editor and go straight to generation
  // (reusing the prior run's config snapshot when one exists).
  const bootstrappedRef = React.useRef(false);
  React.useEffect(() => {
    if (bootstrappedRef.current) return;
    if (isScriptLoading) return;
    if (regenerate && isCollectionLoading) return;
    bootstrappedRef.current = true;

    if (regenerate) {
      const priorConfig = scriptRow?.config ?? null;
      setConfig(priorConfig);
      if (priorConfig) {
        setStep("generating");
      }
      return;
    }

    if (scriptRow?.content) {
      setCurrentScript(scriptRow);
      setScript(scriptRow.content);
      setConfig(scriptRow.config);
      setStep("editor");
    }
  }, [scriptRow, isScriptLoading, regenerate, isCollectionLoading]);

  const handleGenerate = (nextConfig: PodcastConfig) => {
    setConfig(nextConfig);
    setStep("generating");
  };

  const handleGenerationComplete = React.useCallback((generated: PodcastScriptResource) => {
    setCurrentScript(generated);
    setScript(generated.content);
    setStep("editor");
  }, []);

  const loading = isCollectionLoading || (isScriptLoading && !scriptRow);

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
        <PodcastGenerationConfig
          project={project}
          collection={collection}
          initialConfig={config}
          onGenerate={handleGenerate}
        />
      )}

      {step === "generating" && config && (
        <PodcastGenerationState
          project={project}
          collection={collection}
          tweets={tweets}
          config={config}
          onComplete={handleGenerationComplete}
        />
      )}

      {step === "editor" && currentScript && (
        <PodcastScriptEditor
          project={project}
          script={currentScript}
          onScriptChange={setScript}
          focusMode={focusMode}
          onFocusModeChange={setFocusMode}
          onPreviewToggle={() => setStep("preview")}
        />
      )}

      {step === "preview" && (
        <PodcastPreview
          project={project}
          script={script ?? currentScript?.content ?? emptyScriptFor(project)}
          onBackToEditor={() => setStep("editor")}
        />
      )}
    </div>
  );
}

/** Fallback blank script (a canonical row must exist to reach the editor). */
function emptyScriptFor(project: Project): PodcastScript {
  return {
    version: "v1",
    promptVersion: "podcast.script.v1",
    title: project.name,
    description: "",
    hosts: [],
    segments: [
      {
        id: "introduction",
        type: "topic_introduction",
        order: 1,
        dialogue: [],
      },
    ],
    wordCount: 0,
    durationEstimate: { minutes: 0, wordCount: 0, speakingRateWpm: 150 },
  };
}
