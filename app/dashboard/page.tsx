"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { AppLoader } from "@/components/layout/app-loader";
import { Button } from "@/components/ui/button";
import { useWorkspaceStore } from "@/components/providers/workspace-store";

// Modular Dashboard Components
import { DashboardHero } from "@/components/dashboard/dashboard-hero";
import { AnalyticsOverview } from "@/components/dashboard/analytics-overview";
import { ContinueWorking } from "@/components/dashboard/continue-working";
import { RecentContent } from "@/components/dashboard/recent-content";
import { ActivePipeline } from "@/components/dashboard/active-pipeline";
import { GrowthChart } from "@/components/dashboard/growth-chart";
import { CopilotInsights } from "@/components/dashboard/copilot-insights";

// Mock Data (pipeline/projects remain mock; tweet + collection stats come from the store)
import {
  mockAnalyticsStats,
  mockProjectItems,
  mockPipelineJob,
  ProjectItem,
  CollectionItem,
  AnalyticsStats,
} from "@/lib/mock-dashboard-data";

export default function DashboardPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const { tweets, collections } = useWorkspaceStore();

  const recentTweets = useMemo(() => {
    const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
    return tweets.filter((t) => new Date(t.capturedAt).getTime() >= dayAgo).length;
  }, [tweets]);

  const dashboardStats: AnalyticsStats = useMemo(() => {
    const largest = collections.reduce<CollectionItem | null>(
      (acc, c) => (c.tweetsCount > (acc?.tweetsCount ?? 0) ? c : acc),
      null
    );
    const recentlyUpdated = [...collections].sort(
      (a, b) => new Date(b.updatedAtTime).getTime() - new Date(a.updatedAtTime).getTime()
    )[0];

    return {
      ...mockAnalyticsStats,
      tweetsCollected: {
        ...mockAnalyticsStats.tweetsCollected,
        total: tweets.length,
        todayChange: recentTweets,
      },
      collections: {
        total: collections.length,
        largestName: largest?.name ?? "—",
        largestCount: String(largest?.tweetsCount ?? 0),
        recentlyUpdated: recentlyUpdated?.name ?? "—",
      },
    };
  }, [tweets, collections, recentTweets]);

  const dashboardRecentTweets = useMemo(() => {
    return tweets
      .filter((t) => !t.isArchived)
      .sort((a, b) => new Date(b.capturedAt).getTime() - new Date(a.capturedAt).getTime())
      .slice(0, 5);
  }, [tweets]);

  if (isLoading) {
    return <AppLoader />;
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 bg-background">
        <div className="text-center space-y-1.5">
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Access Restricted
          </h2>
          <p className="text-sm text-muted-foreground">
            You must be signed in to access the creator workspace dashboard.
          </p>
        </div>
        <Button
          onClick={() => router.push("/login")}
          className="bg-primary text-primary-foreground font-semibold px-5 rounded-lg"
        >
          Sign In
        </Button>
      </div>
    );
  }

  const handleContinueProject = (project?: ProjectItem) => {
    router.push("/dashboard/projects");
  };

  const handleReviewProject = (project: ProjectItem) => {
    router.push("/dashboard/projects");
  };

  const handleNewProject = () => {
    router.push("/dashboard/projects");
  };

  return (
    <div className="relative p-6 md:p-10 space-y-10 w-full mx-auto pb-24">
      {/* ── Welcome Hero Banner ────────────────────────────── */}
      <DashboardHero
        userName={user.name}
        newTweetsCount={recentTweets}
        draftsCount={2}
        onContinueProject={() => handleContinueProject()}
        onNewProject={handleNewProject}
      />

      {/* ── Analytics Overview Cards ───────────────────────── */}
      <AnalyticsOverview
        stats={dashboardStats}
        onNavigate={(section) => {
          if (section === "tweets") router.push("/dashboard/library");
          if (section === "collections") router.push("/dashboard/collections");
          if (section === "queue") router.push("/dashboard/queue");
          if (section === "projects") router.push("/dashboard/projects");
        }}
      />

      {/* ── Continue Working Section ────────────────────────── */}
      <ContinueWorking
        projects={mockProjectItems}
        onProjectAction={(proj) => {
          if (proj.tag === "READY") {
            handleReviewProject(proj);
          } else {
            handleContinueProject(proj);
          }
        }}
        onNewProject={handleNewProject}
      />

      {/* ── Bottom Grid Layout ──────────────────────────────── */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 items-start">
        
        {/* Left Column (lg:col-span-2) - Chart & Recent Tweets */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          {/* Growth & Activity Line Chart */}
          <GrowthChart />

          {/* Recent Captures Inbox */}
          <RecentContent
            tweets={dashboardRecentTweets}
            onManageFeeds={() => router.push("/dashboard/settings")}
          />
        </div>

        {/* Right Column (lg:col-span-1) - Active Pipeline & Insights */}
        <div className="lg:col-span-1 flex flex-col gap-8">
          {/* Active Job Tracker */}
          <ActivePipeline
            job={mockPipelineJob}
            onViewAll={() => router.push("/dashboard/queue")}
          />

          {/* Copilot Insights Recommendations */}
          <CopilotInsights />
        </div>

      </div>

      {/* ── Bottom Right Floating Action Button (FAB) ────────── */}
      <div className="fixed bottom-6 right-6 z-30 lg:bottom-10 lg:right-10">
        <Button
          onClick={handleNewProject}
          size="icon"
          className="h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/95 hover:scale-105 active:scale-[0.97] transition-all duration-150 cursor-pointer border border-primary/20"
          aria-label="Create new project"
        >
          <Plus className="h-7 w-7 stroke-[2.5]" />
        </Button>
      </div>
    </div>
  );
}
