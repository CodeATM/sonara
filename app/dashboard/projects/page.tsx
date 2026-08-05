"use client";

import Link from "next/link";
import { ArrowLeft, Folder } from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";

export default function ProjectsPage() {
  return (
    <PageContainer
      title="Projects"
      description="Manage your podcast creation pipeline, drafting episodes, and finalized audio projects."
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
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4">
          <Folder className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-bold text-foreground">No Projects Found</h3>
        <p className="text-sm text-muted-foreground max-w-sm mt-1 mb-6">
          Create your first podcast episode by collecting tweets and scripting audio paths.
        </p>
        <Button className="bg-primary text-primary-foreground font-semibold px-5 rounded-lg">
          Start First Project
        </Button>
      </div>
    </PageContainer>
  );
}
