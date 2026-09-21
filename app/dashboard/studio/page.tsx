"use client";

import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";

export default function StudioPage() {
  return (
    <PageContainer
      title="AI Studio"
      description="Write scripts, test voice generations, and synthesize high quality podcast transcripts."
      action={
        <Button asChild variant="outline">
          <Link href="/dashboard" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>
      }
    >
      <div className="flex flex-col items-center justify-center border border-dashed border-border/60 rounded-2xl p-16 text-center bg-card">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4 animate-pulse">
          <Sparkles className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-bold text-foreground">AI Studio</h3>
        <p className="text-sm text-muted-foreground max-w-sm mt-1 mb-6">
          Convert selected text segments or collections into high-fidelity speech synthesis.
        </p>
        <Button className="bg-primary text-primary-foreground font-semibold px-5 rounded-lg">
          Generate Audio Preview
        </Button>
      </div>
    </PageContainer>
  );
}
