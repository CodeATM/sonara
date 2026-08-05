"use client";

import Link from "next/link";
import { ArrowLeft, HelpCircle } from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";

export default function HelpPage() {
  return (
    <PageContainer
      title="Help & Documentation"
      description="Access user guides, technical support details, and API code samples."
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
          <HelpCircle className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-bold text-foreground">Need Support?</h3>
        <p className="text-sm text-muted-foreground max-w-sm mt-1 mb-6">
          Read guides to integrate ThreadPod services, or contact developer support desks directly.
        </p>
        <Button className="bg-primary text-primary-foreground font-semibold px-5 rounded-lg">
          Submit Support Ticket
        </Button>
      </div>
    </PageContainer>
  );
}
