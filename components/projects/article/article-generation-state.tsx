"use client";

import * as React from "react";
import type { Project } from "@/types/projects";
import type { Collection } from "@/types/collections";
import type { Tweet } from "@/types/tweets";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GenerationConfigValues } from "./article-project";

export interface ArticleGenerationStateProps {
  project: Project;
  collection?: Collection;
  tweets: Tweet[];
  configValues: GenerationConfigValues;
  onComplete: (generatedHtml: string) => void;
}

interface Step {
  id: string;
  label: string;
  status: "idle" | "running" | "done";
}

const INITIAL_STEPS: Step[] = [
  { id: "read", label: "Reading collection", status: "idle" },
  { id: "process", label: "Processing tweets", status: "idle" },
  { id: "themes", label: "Identifying themes", status: "idle" },
  { id: "connect", label: "Connecting related ideas", status: "idle" },
  { id: "outline", label: "Building article outline", status: "idle" },
  { id: "write", label: "Writing article draft", status: "idle" },
];

export function ArticleGenerationState({
  project,
  collection,
  tweets,
  configValues,
  onComplete,
}: ArticleGenerationStateProps) {
  const [steps, setSteps] = React.useState<Step[]>(INITIAL_STEPS);
  const [currentStepIdx, setCurrentStepIdx] = React.useState<number>(0);

  React.useEffect(() => {
    setSteps((prev) =>
      prev.map((step, idx) => {
        if (idx === 0) return { ...step, status: "running" };
        return step;
      })
    );
  }, []);

  React.useEffect(() => {
    if (currentStepIdx >= steps.length) {
      // Done generating, trigger completion with mock HTML content
      const timer = setTimeout(() => {
        onComplete(getMockArticleHtml());
      }, 1000);
      return () => clearTimeout(timer);
    }

    const duration = currentStepIdx === steps.length - 1 ? 2500 : 1200; // writing takes longer

    const timer = setTimeout(() => {
      setSteps((prev) =>
        prev.map((step, idx) => {
          if (idx === currentStepIdx) return { ...step, status: "done" };
          if (idx === currentStepIdx + 1) return { ...step, status: "running" };
          return step;
        })
      );
      setCurrentStepIdx((prev) => prev + 1);
    }, duration);

    return () => clearTimeout(timer);
  }, [currentStepIdx, steps.length, onComplete]);

  // High-fidelity article markup containing text blocks, quotes, custom source reference tags
  const getMockArticleHtml = () => {
    return `
      <h1>The Era of Multi-Agent Orchestration</h1>
      <p><em>Why context retention is the true bottleneck for enterprise AI adoption.</em></p>
      <p>By Sonara Editor &bull; Draft &bull; 0 Words</p>
      
      <h2>Beyond the Single Prompt</h2>
      <p>The early days of generative AI were defined by single-turn interactions: ask a question, get an answer. However, the true value for knowledge work lies in persistent context. When agents can pass context seamlessly to one another, the paradigm shifts from task execution to workflow orchestration.</p>
      
      <blockquote>"The ultimate luxury in a saturated digital landscape is the intentional deployment of silence, punctuated only by sounds that elevate the user's focus."</blockquote>
      
      <p>This requires a fundamental rethink of how we structure tool interfaces.<span data-type="source-reference" data-count="3" data-tweet-ids="t1,t2,t3"></span> Companies adopting AI orchestration layers are seeing a 40% reduction in context-switching overhead. The shift from isolated chats to multi-agent grids unlocks massive speed gains in research synthesis.</p>
      
      <h2>The Architecture of Silence</h2>
      <p>Silence, in digital product design, is the canvas. Just as negative space in visual layouts provides breathing room for the eye, structural silence allows the ear to process critical information without competing against a cacophony of micro-interactions. The most sophisticated interfaces today use sound sparingly, reserving it for moments of high user intent or critical systemic feedback.</p>
      
      <h2>Synthesizing Narrative</h2>
      <p>As AI models continue to advance in their ability to parse and generate natural language, the translation from text to spoken narrative becomes increasingly nuanced. We are moving beyond robotic text-to-speech engines into the realm of synthetic voice acting, where cadence, breath, and emotional inflection are meticulously modeled.<span data-type="source-reference" data-count="2" data-tweet-ids="t4,t5"></span> This capability is central to transforming written editorial content into consumable audio experiences that rival premium podcasts.</p>
    `;
  };

  return (
    <div className="flex-1 w-full flex items-center justify-center p-6 bg-background">
      <Card className="max-w-md w-full border-border/15 bg-card/65 shadow-xl backdrop-blur-md">
        <CardContent className="p-8 space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="h-14 w-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center animate-pulse">
              <Sparkles className="h-7 w-7" />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold tracking-widest text-primary uppercase">Sonara AI Pipeline</span>
              <h2 className="text-xl font-bold text-foreground">Analyzing Collection</h2>
              <p className="text-xs text-muted-foreground max-w-xs mt-1">
                Creating draft structure using connected collection details and goals.
              </p>
            </div>
          </div>

          {/* Steps list */}
          <div className="border border-border/10 bg-secondary/15 rounded-xl p-4.5 space-y-3.5">
            {steps.map((step) => (
              <div key={step.id} className="flex items-center justify-between text-xs font-semibold">
                <span className={cn(
                  "transition-colors",
                  step.status === "done" && "text-muted-foreground line-through font-normal",
                  step.status === "running" && "text-foreground font-bold",
                  step.status === "idle" && "text-muted-foreground/60"
                )}>
                  {step.label}
                </span>

                <div className="shrink-0 flex items-center justify-center h-5 w-5">
                  {step.status === "done" && (
                    <div className="h-4.5 w-4.5 rounded-full bg-success/10 text-success flex items-center justify-center">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </div>
                  )}
                  {step.status === "running" && (
                    <Loader2 className="h-4 w-4 text-primary animate-spin" />
                  )}
                  {step.status === "idle" && (
                    <div className="h-2 w-2 rounded-full bg-muted-foreground/20" />
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="w-full bg-secondary/35 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-primary h-full rounded-full transition-all duration-500 ease-out"
              style={{ width: `${(currentStepIdx / steps.length) * 100}%` }}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
