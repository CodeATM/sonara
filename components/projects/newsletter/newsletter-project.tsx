"use client";

import * as React from "react";
import type { Project } from "@/types/projects";
import { useCollectionDetail } from "@/hooks/use-collections";
import { NewsletterEditor } from "./newsletter-editor";
import { NewsletterPreview } from "./newsletter-preview";
import type { NewsletterDocument, NewsletterEditionMeta } from "@/types/newsletter";
import { Skeleton } from "@/components/ui/skeleton";

type NewsletterStep = "editor" | "preview";

const DEFAULT_DOCUMENT: NewsletterDocument = {
  title: "",
  blocks: [],
};

const DEFAULT_META: NewsletterEditionMeta = {
  subjectLine: "",
  previewText: "",
  senderName: "",
  senderEmail: "",
  audienceId: null,
};

export function NewsletterProject({ project }: { project: Project }) {
  const [step, setStep] = React.useState<NewsletterStep>("editor");
  const [document, setDocument] = React.useState<NewsletterDocument>(DEFAULT_DOCUMENT);
  const [meta, setMeta] = React.useState<NewsletterEditionMeta>(DEFAULT_META);

  const { data: collectionDetail, isLoading } = useCollectionDetail(project.collectionId);
  const collection = collectionDetail?.collection;
  const tweets = collectionDetail?.items ?? [];

  if (isLoading) {
    return (
      <div className="w-full px-6 md:px-10 py-8 space-y-6">
        <Skeleton className="w-full h-14 rounded-lg" />
        <div className="flex gap-4">
          <Skeleton className="w-64 h-[60vh] rounded-lg shrink-0" />
          <div className="flex-1 space-y-4">
            <Skeleton className="w-full h-12 rounded-lg" />
            <Skeleton className="w-full h-32 rounded-xl" />
            <Skeleton className="w-full h-32 rounded-xl" />
            <Skeleton className="w-3/4 h-20 rounded-xl" />
          </div>
          <Skeleton className="w-72 h-[60vh] rounded-lg shrink-0" />
        </div>
      </div>
    );
  }

  if (step === "preview") {
    return (
      <NewsletterPreview
        project={project}
        document={document}
        meta={meta}
        onBack={() => setStep("editor")}
      />
    );
  }

  return (
    <NewsletterEditor
      project={project}
      collection={collection}
      tweets={tweets}
      onPreviewToggle={() => setStep("preview")}
      document={document}
      meta={meta}
      onDocumentChange={setDocument}
      onMetaChange={setMeta}
    />
  );
}
