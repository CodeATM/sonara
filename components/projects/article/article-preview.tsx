"use client";

import * as React from "react";
import type { Project } from "@/types/projects";
import type { Collection } from "@/types/collections";
import type { Tweet } from "@/types/tweets";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ArrowLeft, BookOpen, Share2, Globe, Sparkles, ExternalLink, Database } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ArticlePreviewProps {
  project: Project;
  collection?: Collection;
  tweets: Tweet[];
  content: string;
  onBackToEditor: () => void;
}

export function ArticlePreview({
  project,
  collection,
  tweets,
  content,
  onBackToEditor,
}: ArticlePreviewProps) {
  
  // Calculate dynamic stats
  const wordCount = React.useMemo(() => {
    const tempDiv = typeof document !== "undefined" ? document.createElement("div") : null;
    if (!tempDiv) return 0;
    tempDiv.innerHTML = content;
    const text = tempDiv.textContent || tempDiv.innerText || "";
    const cleanText = text.trim();
    if (!cleanText) return 0;
    return cleanText.split(/\s+/).filter(Boolean).length;
  }, [content]);

  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  // Count source references in content
  const sourceRefsCount = React.useMemo(() => {
    const tempDiv = typeof document !== "undefined" ? document.createElement("div") : null;
    if (!tempDiv) return 0;
    tempDiv.innerHTML = content;
    const refs = tempDiv.querySelectorAll('span[data-type="source-reference"]');
    let total = 0;
    refs.forEach((ref) => {
      const countAttr = ref.getAttribute("data-count");
      total += countAttr ? parseInt(countAttr, 10) : 1;
    });
    return total;
  }, [content]);

  // Format the document content to replace source reference spans with styled mock links
  const formattedContent = React.useMemo(() => {
    if (typeof window === "undefined") return content;
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = content;

    const refs = tempDiv.querySelectorAll('span[data-type="source-reference"]');
    refs.forEach((ref, index) => {
      const count = ref.getAttribute("data-count") || "1";
      const badge = document.createElement("span");
      badge.className = "inline-flex items-center mx-1 px-1.5 py-0.5 text-[9px] font-bold bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded cursor-pointer select-none font-sans";
      badge.textContent = `[ ${count} sources ]`;
      ref.parentNode?.replaceChild(badge, ref);
    });

    return tempDiv.innerHTML;
  }, [content]);

  return (
    <div className="w-full min-h-screen bg-[#0d0d0e] text-[#f4f4f5] flex flex-col font-serif select-text">
      
      {/* Top Preview Control Header */}
      <header className="h-16 border-b border-border/10 flex items-center justify-between px-4 md:px-8 shrink-0 bg-[#0d0d0e]/80 backdrop-blur sticky top-0 z-15 font-sans select-none">
        
        {/* Back Button */}
        <Button
          onClick={onBackToEditor}
          variant="ghost"
          size="sm"
          className="h-9 text-xs font-semibold hover:bg-secondary/40 text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer rounded-lg border border-border/10"
        >
          <ArrowLeft className="h-4 w-4" />
          Edit Article
        </Button>

        {/* Preview Status Pill */}
        <div className="hidden md:flex flex-col items-center">
          <span className="text-[10px] font-bold bg-primary/15 text-primary border border-primary/25 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            Preview Mode
          </span>
          <span className="text-[10px] text-muted-foreground mt-1.5 font-semibold">
            {readTime} min read &bull; {wordCount} Words &bull; {sourceRefsCount || tweets.length} Sources
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="h-9 font-semibold text-xs border border-border/10 text-foreground hover:bg-secondary/40 cursor-pointer rounded-lg gap-1.5"
          >
            <Share2 className="h-3.5 w-3.5" />
            Export
          </Button>
          <Button
            size="sm"
            className="h-9 font-semibold text-xs bg-primary text-primary-foreground hover:bg-primary/95 rounded-lg gap-1.5 cursor-pointer shadow-sm shadow-primary/20"
          >
            <Globe className="h-3.5 w-3.5" />
            Publish
          </Button>
        </div>
      </header>

      {/* Main Preview Container */}
      <main className="flex-1 overflow-y-auto py-16 px-6 flex flex-col items-center bg-[#0d0d0e]">
        <article className="max-w-2xl w-full space-y-8">
          
          {/* Header Info */}
          <div className="space-y-6 text-center select-none font-sans">
            <span className="text-[10px] font-extrabold text-primary uppercase tracking-widest block">Featured Editorial</span>
            
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground font-sans leading-tight">
              {project.name || "The Sonic Topography of the Modern Web"}
            </h1>

            {/* Author Block */}
            <div className="flex items-center justify-center gap-3">
              <Avatar className="h-9 w-9 border border-border/20 shrink-0">
                <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold font-sans">
                  SE
                </AvatarFallback>
              </Avatar>
              <div className="text-left leading-none font-sans">
                <p className="font-bold text-xs text-foreground">Sonara Editor</p>
                <span className="text-[10px] text-muted-foreground mt-1 block">Drafted &bull; October 24, 2026</span>
              </div>
            </div>
          </div>

          {/* Art Illustration Image */}
          <div className="space-y-2.5 pt-4 select-none">
            <div className="overflow-hidden rounded-xl border border-border/10 bg-secondary/10 shadow-lg">
              <img
                src="/sonic_topography.png"
                alt="Sonic Art Installation"
                className="w-full h-80 object-cover hover:scale-[1.01] transition-transform duration-500"
              />
            </div>
            <p className="text-[11px] text-muted-foreground text-center font-sans italic">
              Visualizing audio landscapes through generative models.
            </p>
          </div>

          {/* Rendered content */}
          <div
            className="prose prose-purple dark:prose-invert max-w-none text-[#e4e4e7] leading-relaxed text-[15px] space-y-6 font-serif pt-6 select-text"
            dangerouslySetInnerHTML={{ __html: formattedContent }}
          />

          {/* Footnotes / Sources Citation */}
          <section className="border-t border-border/10 pt-10 mt-16 space-y-5 font-sans select-none">
            <h4 className="text-xs font-bold text-foreground flex items-center gap-2 uppercase tracking-wider">
              <Database className="h-4 w-4 text-primary shrink-0" />
              Citations & Sources
            </h4>

            <div className="space-y-3">
              {[
                { id: 1, title: "Sonic Audio in UI Design", source: "Journal of Digital Interaction, Vol. 14, Issue 2" },
                { id: 2, title: "Cognitive Load and Acoustic Environments", source: "Peterson, D., & Vance, A. (2025)" },
                { id: 3, title: "The Aesthetics of Silence in Computing", source: "Symposium on Minimalist Interfaces" },
                { id: 4, title: "Advances in High-Fidelity Synthetic Voice Models", source: "AI Research Institute Annual Review" },
              ].map((cite) => (
                <div key={cite.id} className="text-xs text-muted-foreground flex items-baseline gap-2 pb-2.5 border-b border-border/5">
                  <span className="font-bold text-primary shrink-0">{cite.id}.</span>
                  <div className="flex-1 min-w-0">
                    <span className="font-semibold text-foreground">{cite.title}</span> &bull; {cite.source}
                  </div>
                  <button className="text-[10px] text-primary hover:text-primary/80 font-bold flex items-center gap-0.5 cursor-pointer">
                    View Source
                    <ExternalLink className="h-2.5 w-2.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>

        </article>
      </main>
      
    </div>
  );
}
