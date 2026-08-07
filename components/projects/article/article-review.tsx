"use client";

import * as React from "react";
import { AlertTriangle, Sparkles, Check, X, HelpCircle, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function ArticleReview() {
  const suggestions = [
    {
      id: "s1",
      type: "Unsupported Claim",
      icon: AlertTriangle,
      iconColor: "text-amber-500 bg-amber-500/10",
      desc: 'The claim about "40% reduction" needs a stronger citation from your Source Collection.',
      actionLabel: "Find Source",
    },
    {
      id: "s2",
      type: "Repetitive Phrasing",
      icon: Sparkles,
      iconColor: "text-primary bg-primary/10",
      desc: 'The concept of "Silence" is repeated multiple times. Consider grouping related sections.',
      actionLabel: "Optimize Structure",
    },
  ];

  return (
    <div className="p-4 space-y-4 font-sans select-none">
      <div className="flex items-center justify-between border-b border-border/10 pb-2">
        <span className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider block">AI Suggestions</span>
      </div>

      <div className="space-y-3.5">
        {suggestions.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.id} className="border-border/15 bg-card/60 shadow-none hover:border-border/30 transition-all duration-200">
              <CardContent className="p-4 space-y-3">
                
                {/* Title badge row */}
                <div className="flex items-center gap-2">
                  <div className={`h-6 w-6 rounded-md flex items-center justify-center shrink-0 ${s.iconColor}`}>
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <span className="font-bold text-xs text-foreground">{s.type}</span>
                </div>

                {/* Suggestion description text */}
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {s.desc}
                </p>

                {/* Footer action buttons */}
                <div className="flex items-center justify-between pt-2 border-t border-border/5">
                  <div className="flex items-center gap-1.5">
                    <button className="p-1 rounded hover:bg-success/15 text-success transition-colors cursor-pointer" title="Accept recommendation">
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                    </button>
                    <button className="p-1 rounded hover:bg-destructive/15 text-destructive transition-colors cursor-pointer" title="Dismiss suggestion">
                      <X className="h-3.5 w-3.5 stroke-[2.5]" />
                    </button>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6.5 text-[10px] px-2 font-bold text-primary hover:bg-primary/5 rounded border border-transparent hover:border-primary/20 gap-0.5 cursor-pointer"
                  >
                    {s.actionLabel}
                    <ArrowRight className="h-3 w-3 stroke-[2.5]" />
                  </Button>
                </div>

              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="p-3 bg-secondary/15 border border-border/10 rounded-xl flex gap-2.5 items-start mt-2">
        <HelpCircle className="h-4.5 w-4.5 text-muted-foreground shrink-0 mt-0.5" />
        <p className="text-[10px] text-muted-foreground leading-relaxed">
          AI suggestions scan your document in real-time, checking statements against connected Collection facts to guarantee maximum citation accuracy.
        </p>
      </div>

    </div>
  );
}
