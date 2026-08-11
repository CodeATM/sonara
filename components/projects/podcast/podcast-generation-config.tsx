"use client";

import * as React from "react";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import type { Project } from "@/types/projects";
import type { Collection } from "@/types/collections";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Sparkles, Database, HelpCircle, Mic2, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import {
  DEFAULT_EPISODE_LENGTH_MINUTES,
  DEFAULT_SPEAKING_RATE_WPM,
  PODCAST_CONFIG_VERSION,
  PODCAST_MAX_HOSTS,
} from "@/types/podcast-scripts";
import type { PodcastConfig } from "@/types/podcast-scripts";

const hostSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1, "Name is required"),
  role: z.string().min(1, "Role is required"),
  personality: z.string().min(1),
  speakingStyle: z.string().min(1),
});

const configSchema = z.object({
  hosts: z.array(hostSchema).min(1).max(PODCAST_MAX_HOSTS),
  tone: z.string().min(1, "Tone is required"),
  audience: z.string().min(1, "Audience is required"),
  episodeLengthMinutes: z.number().int().min(5).max(60),
  language: z.string().min(1),
  conversationStyle: z.string().min(1),
  energy: z.number().int().min(0).max(100),
  perspective: z.string().min(1),
  introStyle: z.string().min(1),
  outroStyle: z.string().min(1),
  additionalInstructions: z.string().optional(),
  speakingRateWpm: z.number().int().min(50).max(400),
});

export interface PodcastGenerationConfigProps {
  project: Project;
  collection?: Collection;
  /** Current config snapshot (from a prior run) to pre-fill the form. */
  initialConfig?: PodcastConfig | null;
  onGenerate: (config: PodcastConfig) => void;
}

const DEFAULT_HOSTS = [
  {
    id: "host-1",
    name: "Alex Morgan",
    role: "Lead host",
    personality: "Curious, direct, and grounded.",
    speakingStyle: "Asks crisp questions and synthesizes for the listener.",
  },
  {
    id: "host-2",
    name: "Priya Nair",
    role: "Co-host",
    personality: "Analytical, warm, occasionally playful.",
    speakingStyle: "Challenges ideas respectfully and brings the contrarian take.",
  },
];

export function PodcastGenerationConfig({
  collection,
  initialConfig,
  onGenerate,
}: PodcastGenerationConfigProps) {
  const { control, handleSubmit, watch, setValue } = useForm<z.infer<typeof configSchema>>({
    resolver: zodResolver(configSchema),
    defaultValues: initialConfig
      ? {
          hosts: initialConfig.hosts,
          tone: initialConfig.tone,
          audience: initialConfig.audience,
          episodeLengthMinutes: initialConfig.episodeLengthMinutes,
          language: initialConfig.language,
          conversationStyle: initialConfig.conversationStyle,
          energy: initialConfig.energy,
          perspective: initialConfig.perspective,
          introStyle: initialConfig.introStyle,
          outroStyle: initialConfig.outroStyle,
          additionalInstructions: initialConfig.additionalInstructions,
          speakingRateWpm: initialConfig.speakingRateWpm,
        }
      : {
          hosts: DEFAULT_HOSTS,
          tone: "Informative and conversational",
          audience: "Professionals curious about the topic",
          episodeLengthMinutes: DEFAULT_EPISODE_LENGTH_MINUTES,
          language: "English",
          conversationStyle: "Natural back-and-forth with balanced airtime",
          energy: 65,
          perspective: "Balanced, evidence-led, no cheerleading",
          introStyle: "Cold open with a hook, then a one-line premise",
          outroStyle: "Key takeaway recap and a soft call-to-action",
          speakingRateWpm: DEFAULT_SPEAKING_RATE_WPM,
        },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "hosts",
  });

  const onSubmit = (data: z.infer<typeof configSchema>) => {
    onGenerate({
      version: PODCAST_CONFIG_VERSION,
      hosts: data.hosts,
      tone: data.tone,
      audience: data.audience,
      episodeLengthMinutes: data.episodeLengthMinutes,
      language: data.language,
      conversationStyle: data.conversationStyle,
      energy: data.energy,
      perspective: data.perspective,
      introStyle: data.introStyle,
      outroStyle: data.outroStyle,
      additionalInstructions: data.additionalInstructions,
      speakingRateWpm: data.speakingRateWpm,
    });
  };

  const episodeLength = watch("episodeLengthMinutes");
  const wpm = watch("speakingRateWpm");
  const estimatedWords = Math.round(episodeLength * wpm);

  return (
    <PageContainer
      title="Projects"
      description="Create dynamic podcast episodes from your captured knowledge base."
      action={
        <Button asChild variant="outline">
          <Link href="/dashboard/projects" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Projects
          </Link>
        </Button>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pb-16">
        {/* Left: intro + hosts */}
        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              Plan an <span className="text-primary bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">episode</span>?
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Configure the hosts, tone and episode length — Sonara plans the
              structure, then writes the host dialogue grounded on your collection.
            </p>
          </div>

          {/* Hosts editor */}
          <Card className="border-border/15 bg-card/70 shadow-lg backdrop-blur-md">
            <CardContent className="p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-border/10 pb-4">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                  <span className="text-[10px] font-bold tracking-wider text-foreground uppercase">
                    Hosts
                  </span>
                </div>
                <span className="text-[10px] font-bold text-muted-foreground">
                  {fields.length}/{PODCAST_MAX_HOSTS}
                </span>
              </div>

              <div className="space-y-4">
                {fields.map((field, index) => (
                  <div key={field.id} className="rounded-xl border border-border/15 bg-secondary/20 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                        <Mic2 className="h-3.5 w-3.5 text-primary" />
                        Host {index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => remove(index)}
                        disabled={fields.length <= 1}
                        className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Remove host"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <Controller
                        name={`hosts.${index}.name`}
                        control={control}
                        render={({ field: f }) => (
                          <Input {...f} placeholder="Name" className="h-9 text-xs bg-background/50 border-border/15 focus-visible:ring-primary/45" />
                        )}
                      />
                      <Controller
                        name={`hosts.${index}.role`}
                        control={control}
                        render={({ field: f }) => (
                          <Input {...f} placeholder="Role (e.g. Lead host)" className="h-9 text-xs bg-background/50 border-border/15 focus-visible:ring-primary/45" />
                        )}
                      />
                    </div>
                    <Controller
                      name={`hosts.${index}.personality`}
                      control={control}
                      render={({ field: f }) => (
                        <Textarea {...f} placeholder="Personality" rows={2} className="text-xs bg-background/50 border-border/15 focus-visible:ring-primary/45" />
                      )}
                    />
                    <Controller
                      name={`hosts.${index}.speakingStyle`}
                      control={control}
                      render={({ field: f }) => (
                        <Textarea {...f} placeholder="Speaking style" rows={2} className="text-xs bg-background/50 border-border/15 focus-visible:ring-primary/45" />
                      )}
                    />
                  </div>
                ))}
              </div>

              {fields.length < PODCAST_MAX_HOSTS && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    append({
                      id: `host-${Date.now()}`,
                      name: "",
                      role: "Guest host",
                      personality: "",
                      speakingStyle: "",
                    })
                  }
                  className="h-9 font-semibold text-xs border-border/40 text-foreground hover:bg-secondary/40 rounded-lg gap-1.5 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Host
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: generation config */}
        <div className="lg:col-span-5">
          <Card className="border-border/15 bg-card/70 shadow-lg backdrop-blur-md">
            <CardContent className="p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-border/10 pb-4">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                  <span className="text-[10px] font-bold tracking-wider text-foreground uppercase">
                    Episode Config
                  </span>
                </div>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </div>

              <div className="p-3.5 rounded-xl border border-border/15 bg-secondary/20 flex gap-3.5 items-center">
                <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <Database className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[9.5px] font-bold text-muted-foreground uppercase tracking-wider">Active Source Collection</span>
                  <p className="font-bold text-sm text-foreground truncate mt-0.5">
                    {collection?.name || "AI Agents Research"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {collection?.tweetCount || 24} items &bull; Last updated 2h ago
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                {/* Tone */}
                <div className="space-y-2">
                  <label htmlFor="tone" className="text-xs font-semibold text-foreground">Tone</label>
                  <Controller
                    name="tone"
                    control={control}
                    render={({ field }) => (
                      <Input id="tone" {...field} placeholder="e.g. Informative and conversational" className="h-10 text-xs bg-background/50 border-border/15 focus-visible:ring-primary/45" />
                    )}
                  />
                </div>

                {/* Audience */}
                <div className="space-y-2">
                  <label htmlFor="audience" className="text-xs font-semibold text-foreground">Target Audience</label>
                  <Controller
                    name="audience"
                    control={control}
                    render={({ field }) => (
                      <Input id="audience" {...field} placeholder="e.g. Professionals curious about the topic" className="h-10 text-xs bg-background/50 border-border/15 focus-visible:ring-primary/45" />
                    )}
                  />
                </div>

                {/* Episode length */}
                <div className="space-y-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-semibold text-foreground">Episode Length</span>
                    <span className="text-[10px] font-bold text-muted-foreground bg-secondary/80 border border-border/25 px-2 py-0.5 rounded-sm">
                      {episodeLength} min &bull; ~{estimatedWords.toLocaleString()} words
                    </span>
                  </div>
                  <Controller
                    name="episodeLengthMinutes"
                    control={control}
                    render={({ field }) => (
                      <input
                        type="range"
                        min="5"
                        max="60"
                        value={field.value}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                        className="w-full h-1 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary focus:outline-none"
                      />
                    )}
                  />
                </div>

                {/* Energy */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    <span>Laid back</span>
                    <span>High energy</span>
                  </div>
                  <Controller
                    name="energy"
                    control={control}
                    render={({ field }) => (
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={field.value}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                        className="w-full h-1 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary focus:outline-none"
                      />
                    )}
                  />
                </div>

                {/* Speaking rate */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    <span>Speaking Rate</span>
                    <span>{wpm} wpm</span>
                  </div>
                  <Controller
                    name="speakingRateWpm"
                    control={control}
                    render={({ field }) => (
                      <input
                        type="range"
                        min="50"
                        max="400"
                        value={field.value}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                        className="w-full h-1 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary focus:outline-none"
                      />
                    )}
                  />
                </div>

                {/* Language */}
                <div className="space-y-2">
                  <label htmlFor="language" className="text-xs font-semibold text-foreground">Language</label>
                  <Controller
                    name="language"
                    control={control}
                    render={({ field }) => (
                      <Input id="language" {...field} placeholder="English" className="h-10 text-xs bg-background/50 border-border/15 focus-visible:ring-primary/45" />
                    )}
                  />
                </div>

                {/* Conversation style */}
                <div className="space-y-2">
                  <label htmlFor="conversationStyle" className="text-xs font-semibold text-foreground">Conversation Style</label>
                  <Controller
                    name="conversationStyle"
                    control={control}
                    render={({ field }) => (
                      <Textarea id="conversationStyle" {...field} rows={2} placeholder="Natural back-and-forth with balanced airtime" className="text-xs bg-background/50 border-border/15 focus-visible:ring-primary/45" />
                    )}
                  />
                </div>

                {/* Perspective */}
                <div className="space-y-2">
                  <label htmlFor="perspective" className="text-xs font-semibold text-foreground">Perspective</label>
                  <Controller
                    name="perspective"
                    control={control}
                    render={({ field }) => (
                      <Textarea id="perspective" {...field} rows={2} placeholder="Balanced, evidence-led, no cheerleading" className="text-xs bg-background/50 border-border/15 focus-visible:ring-primary/45" />
                    )}
                  />
                </div>

                {/* Intro / Outro styles */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <label htmlFor="introStyle" className="text-xs font-semibold text-foreground">Intro Style</label>
                    <Controller
                      name="introStyle"
                      control={control}
                      render={({ field }) => (
                        <Input id="introStyle" {...field} placeholder="Cold open with a hook" className="h-10 text-xs bg-background/50 border-border/15 focus-visible:ring-primary/45" />
                      )}
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="outroStyle" className="text-xs font-semibold text-foreground">Outro Style</label>
                    <Controller
                      name="outroStyle"
                      control={control}
                      render={({ field }) => (
                        <Input id="outroStyle" {...field} placeholder="Takeaway recap + CTA" className="h-10 text-xs bg-background/50 border-border/15 focus-visible:ring-primary/45" />
                      )}
                    />
                  </div>
                </div>

                {/* Additional instructions */}
                <div className="space-y-2">
                  <label htmlFor="additionalInstructions" className="text-xs font-semibold text-foreground">Additional Instructions</label>
                  <Controller
                    name="additionalInstructions"
                    control={control}
                    render={({ field }) => (
                      <Textarea id="additionalInstructions" {...field} rows={2} placeholder="Optional — extra direction for the writer" className="text-xs bg-background/50 border-border/15 focus-visible:ring-primary/45" />
                    )}
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-border/10">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setValue("hosts", DEFAULT_HOSTS)}
                  className="flex-1 h-10 font-semibold text-xs border border-border/30 rounded-lg bg-transparent text-foreground hover:bg-secondary/40 cursor-pointer"
                >
                  Reset
                </Button>
                <Button
                  type="submit"
                  disabled={!collection}
                  className="flex-1 h-10 font-semibold text-xs bg-primary text-primary-foreground hover:bg-primary/95 rounded-lg cursor-pointer flex items-center gap-1.5 shadow-sm shadow-primary/20"
                >
                  <Sparkles className="h-3.5 w-3.5 fill-current" />
                  Generate Episode
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </form>
    </PageContainer>
  );
}
