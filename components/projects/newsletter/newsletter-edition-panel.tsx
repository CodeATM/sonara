"use client";

import * as React from "react";
import type { NewsletterDocument, NewsletterEditionMeta } from "@/types/newsletter";
import { useAudience } from "@/hooks/use-subscribers";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, XCircle, AlertCircle, Users, Mail, Send } from "lucide-react";
import { cn } from "@/lib/utils";

interface NewsletterEditionPanelProps {
  document: NewsletterDocument;
  meta: NewsletterEditionMeta;
  onMetaChange: (meta: NewsletterEditionMeta) => void;
}

interface PreflightItem {
  label: string;
  ok: boolean;
  warning?: boolean;
}

export function NewsletterEditionPanel({
  document,
  meta,
  onMetaChange,
}: NewsletterEditionPanelProps) {
  const { data: audienceData, isLoading: isAudienceLoading } = useAudience();

  const preflight: PreflightItem[] = [
    {
      label: "Subject & Preview set",
      ok: meta.subjectLine.trim().length > 0 && meta.previewText.trim().length > 0,
    },
    {
      label: "Audience selected",
      ok: meta.audienceId !== null,
    },
    {
      label: "Sender configured",
      ok: meta.senderName.trim().length > 0 && meta.senderEmail.trim().length > 0,
      warning: !meta.senderEmail.includes("@"),
    },
    {
      label: "Content exists",
      ok: document.blocks.length > 0 && document.blocks.some((b) => {
        if (b.type === "paragraph") return b.content.replace(/<[^>]+>/g, "").trim().length > 0;
        if (b.type === "heading") return b.content.trim().length > 0;
        return true;
      }),
    },
  ];

  return (
    <aside className="w-72 border-l border-border/40 bg-card/10 flex flex-col h-full shrink-0 overflow-y-auto">
      <div className="p-4 border-b border-border/10 shrink-0">
        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
          Edition Details
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">

        {/* Subject Line */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
            Subject Line
          </label>
          <Textarea
            value={meta.subjectLine}
            onChange={(e) => onMetaChange({ ...meta, subjectLine: e.target.value })}
            placeholder="The AI systems changing how we work..."
            rows={2}
            className="text-sm resize-none border-border/30 bg-secondary/20 focus-visible:ring-primary/30"
          />
          <p className="text-[10px] text-muted-foreground/60 text-right">
            {meta.subjectLine.length} chars
          </p>
        </div>

        {/* Preview Text */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
            Preview Text
          </label>
          <Textarea
            value={meta.previewText}
            onChange={(e) => onMetaChange({ ...meta, previewText: e.target.value })}
            placeholder="Beyond the hype, here are the actual workflows..."
            rows={2}
            className="text-sm resize-none border-border/30 bg-secondary/20 focus-visible:ring-primary/30"
          />
        </div>

        {/* Sender */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
            Sender
          </label>
          <Input
            value={meta.senderName}
            onChange={(e) => onMetaChange({ ...meta, senderName: e.target.value })}
            placeholder="Your Name"
            className="text-sm border-border/30 bg-secondary/20"
          />
          <Input
            value={meta.senderEmail}
            onChange={(e) => onMetaChange({ ...meta, senderEmail: e.target.value })}
            placeholder="you@yourdomain.com"
            type="email"
            className="text-sm border-border/30 bg-secondary/20"
          />
        </div>

        {/* Audience */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
              Audience
            </label>
            {audienceData && (
              <Badge variant="outline" className="text-[10px] gap-1 border-border/30 text-muted-foreground">
                <Users className="h-3 w-3" />
                {audienceData.totalSubscribers.toLocaleString()} Subs
              </Badge>
            )}
          </div>

          {isAudienceLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-8 w-full rounded-lg" />
              <Skeleton className="h-8 w-full rounded-lg" />
            </div>
          ) : audienceData?.segments && audienceData.segments.length > 0 ? (
            <div className="space-y-1.5">
              {/* All subscribers option */}
              <button
                onClick={() => onMetaChange({ ...meta, audienceId: "all" })}
                className={cn(
                  "w-full flex items-center gap-2.5 p-2.5 rounded-lg border transition-all text-left cursor-pointer",
                  meta.audienceId === "all"
                    ? "border-primary/30 bg-primary/5 text-foreground"
                    : "border-border/20 hover:border-border/40 text-muted-foreground hover:text-foreground"
                )}
              >
                <div className={cn(
                  "h-3.5 w-3.5 rounded-full border-2 shrink-0 transition-colors",
                  meta.audienceId === "all" ? "border-primary bg-primary" : "border-border"
                )} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold">All Subscribers</p>
                  <p className="text-[10px] text-muted-foreground">{audienceData.totalSubscribers.toLocaleString()} subscribers</p>
                </div>
              </button>

              {/* Segments */}
              {audienceData.segments.map((seg) => (
                <button
                  key={seg.id}
                  onClick={() => onMetaChange({ ...meta, audienceId: seg.id })}
                  className={cn(
                    "w-full flex items-center gap-2.5 p-2.5 rounded-lg border transition-all text-left cursor-pointer",
                    meta.audienceId === seg.id
                      ? "border-primary/30 bg-primary/5 text-foreground"
                      : "border-border/20 hover:border-border/40 text-muted-foreground hover:text-foreground"
                  )}
                >
                  <div className={cn(
                    "h-3.5 w-3.5 rounded-full border-2 shrink-0 transition-colors",
                    meta.audienceId === seg.id ? "border-primary bg-primary" : "border-border"
                  )} />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold">{seg.name}</p>
                    <p className="text-[10px] text-muted-foreground">{seg.subscriberCount.toLocaleString()} subscribers</p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-1.5">
              {/* Fallback when no segments from API */}
              {[
                { id: "all", label: "All Subscribers" },
              ].map(({ id, label }) => (
                <button
                  key={id}
                  onClick={() => onMetaChange({ ...meta, audienceId: id })}
                  className={cn(
                    "w-full flex items-center gap-2.5 p-2.5 rounded-lg border transition-all text-left cursor-pointer",
                    meta.audienceId === id
                      ? "border-primary/30 bg-primary/5 text-foreground"
                      : "border-border/20 hover:border-border/40 text-muted-foreground"
                  )}
                >
                  <div className={cn(
                    "h-3.5 w-3.5 rounded-full border-2 shrink-0",
                    meta.audienceId === id ? "border-primary bg-primary" : "border-border"
                  )} />
                  <span className="text-xs font-semibold">{label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Pre-flight check */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
            Pre-flight Check
          </label>
          <div className="space-y-1.5">
            {preflight.map((item) => {
              const Icon = item.ok
                ? CheckCircle2
                : item.warning
                ? AlertCircle
                : XCircle;
              return (
                <div key={item.label} className="flex items-center gap-2">
                  <Icon
                    className={cn(
                      "h-3.5 w-3.5 shrink-0",
                      item.ok
                        ? "text-success"
                        : item.warning
                        ? "text-amber-500"
                        : "text-destructive"
                    )}
                  />
                  <span
                    className={cn(
                      "text-[11px] font-medium",
                      item.ok ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {item.ok ? item.label : `Missing: ${item.label}`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
