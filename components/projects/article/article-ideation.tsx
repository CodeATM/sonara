"use client";

import * as React from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Plus, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AutoGrowTextarea } from "@/components/ui/auto-grow-textarea";
import { cn } from "@/lib/utils";
import type {
  EditorialPlan,
  EditorialSection,
} from "@/types/articles";
import type { GenerationPhase } from "@/hooks/use-article-generation";

export interface ArticleIdeationProps {
  plan: EditorialPlan;
  progress: GenerationPhase;
  onPlanChange: (plan: EditorialPlan) => void;
  onGenerate: (plan: EditorialPlan) => void;
  onRegenerate: () => void;
}

interface SortableSectionProps {
  section: EditorialSection;
  index: number;
  onChange: (next: EditorialSection) => void;
  onRemove: () => void;
}

function SortableSection({ section, index, onChange, onRemove }: SortableSectionProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: section.id,
  });

  const setKeyPoint = (kpIndex: number, value: string) => {
    const keyPoints = section.keyPoints.map((kp, i) => (i === kpIndex ? value : kp));
    onChange({ ...section, keyPoints });
  };

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "border border-border/15 rounded-xl bg-background/60 p-4 space-y-3",
        isDragging && "opacity-60 ring-2 ring-primary/40"
      )}
    >
      <div className="flex items-center gap-2.5">
        <span className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase w-5 text-right">
          {index + 1}
        </span>
        <button
          {...attributes}
          {...listeners}
          className="p-1 rounded hover:bg-secondary/50 text-muted-foreground/40 cursor-grab active:cursor-grabbing touch-none"
          aria-label="Reorder section"
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <AutoGrowTextarea
          value={section.heading}
          onChange={(e) => onChange({ ...section, heading: e.target.value })}
          placeholder="Section heading"
          rows={1}
          className="min-h-[32px] text-sm font-semibold bg-transparent border-border/20 focus-visible:ring-primary/45"
        />
        <button
          onClick={onRemove}
          className="p-1.5 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive cursor-pointer"
          aria-label="Remove section"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      <AutoGrowTextarea
        value={section.purpose}
        onChange={(e) => onChange({ ...section, purpose: e.target.value })}
        placeholder="What this section should accomplish"
        rows={2}
        className="text-xs bg-transparent border-border/20 focus-visible:ring-primary/45"
      />

      <div className="space-y-1.5">
        {section.keyPoints.map((kp, kpIndex) => (
          <div key={kpIndex} className="flex items-start gap-2">
            <span className="mt-2.5 h-1.5 w-1.5 rounded-full bg-primary/50 shrink-0" />
            <AutoGrowTextarea
              value={kp}
              onChange={(e) => setKeyPoint(kpIndex, e.target.value)}
              placeholder="Key point"
              rows={1}
              className="min-h-0 text-xs bg-transparent border-border/20 focus-visible:ring-primary/45"
            />
          </div>
        ))}
      </div>

      <div className="flex items-center justify-end gap-2 pt-1">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onChange({ ...section, keyPoints: [...section.keyPoints, ""] })}
          className="h-7 text-[11px] font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
        >
          <Plus className="h-3 w-3" /> Add point
        </Button>
        <label className="flex items-center gap-1.5 text-[10px] font-semibold text-muted-foreground">
          Words
          <input
            type="number"
            min={50}
            max={2000}
            step={50}
            value={section.approximateWordCount}
            onChange={(e) =>
              onChange({ ...section, approximateWordCount: Number(e.target.value) || 0 })
            }
            className="w-20 h-7 px-2 rounded-lg border border-border/20 bg-transparent text-xs focus-visible:ring-primary/45 focus:outline-none"
          />
        </label>
      </div>
    </div>
  );
}

export function ArticleIdeation({
  plan,
  progress,
  onPlanChange,
  onGenerate,
  onRegenerate,
}: ArticleIdeationProps) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));
  const isDrafting = progress === "drafting" || progress === "done";

  const updateSection = (id: string, next: EditorialSection) => {
    onPlanChange({
      ...plan,
      sections: plan.sections.map((s) => (s.id === id ? next : s)),
    });
  };

  const removeSection = (id: string) => {
    onPlanChange({ ...plan, sections: plan.sections.filter((s) => s.id !== id) });
  };

  const addSection = () => {
    const id = `section_${Date.now()}`;
    onPlanChange({
      ...plan,
      sections: [
        ...plan.sections,
        {
          id,
          heading: "",
          purpose: "",
          keyPoints: [""],
          sourceIds: [],
          approximateWordCount: 300,
        },
      ],
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const from = plan.sections.findIndex((s) => s.id === active.id);
    const to = plan.sections.findIndex((s) => s.id === over.id);
    if (from === -1 || to === -1) return;
    const reordered = plan.sections.slice();
    const [moved] = reordered.splice(from, 1);
    reordered.splice(to, 0, moved);
    onPlanChange({ ...plan, sections: reordered });
  };

  return (
    <div className="article-ideation flex-1 w-full flex items-start justify-center p-6 bg-background">
      <div className="w-full max-w-2xl space-y-4">
        <Card className="border-border/15 bg-card/65 shadow-xl backdrop-blur-md">
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-widest text-primary uppercase">
                Ideation &mdash; review the outline
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onRegenerate}
                disabled={isDrafting}
                className="h-7 text-[11px] font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
              >
                Regenerate outline
              </Button>
            </div>
            <div className="h-px bg-border/10" />

            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  Working title
                </label>
                <AutoGrowTextarea
                  value={plan.workingTitle}
                  onChange={(e) => onPlanChange({ ...plan, workingTitle: e.target.value })}
                  placeholder="Article working title"
                  rows={1}
                  className="min-h-[44px] text-sm font-semibold bg-background/50 border-border/15 focus-visible:ring-primary/45"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  Thesis
                </label>
                <AutoGrowTextarea
                  value={plan.thesis}
                  onChange={(e) => onPlanChange({ ...plan, thesis: e.target.value })}
                  placeholder="One-sentence thesis"
                  rows={2}
                  className="text-sm bg-background/50 border-border/15 focus-visible:ring-primary/45"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/15 bg-card/65 shadow-xl backdrop-blur-md">
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
                Section outline &mdash; drag to reorder
              </span>
              <span className="text-[10px] font-semibold text-muted-foreground bg-secondary/60 border border-border/25 px-2 py-0.5 rounded-sm">
                ~{plan.sections.reduce((sum, s) => sum + s.approximateWordCount, 0)} words
              </span>
            </div>

            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext
                items={plan.sections.map((s) => s.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-3">
                  {plan.sections.map((section, index) => (
                    <SortableSection
                      key={section.id}
                      section={section}
                      index={index}
                      onChange={(next) => updateSection(section.id, next)}
                      onRemove={() => removeSection(section.id)}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>

            <Button
              type="button"
              variant="outline"
              className="w-full h-9 text-xs font-semibold cursor-pointer"
              onClick={addSection}
              disabled={isDrafting}
            >
              <Plus className="h-3.5 w-3.5" /> Add section
            </Button>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button
            onClick={() => onGenerate(plan)}
            disabled={isDrafting || plan.sections.length === 0}
            className="h-11 px-6 font-semibold text-sm bg-primary text-primary-foreground hover:bg-primary/95 rounded-lg cursor-pointer flex items-center gap-2 shadow-sm shadow-primary/20"
          >
            {isDrafting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Writing article...
              </>
            ) : (
              "Generate Article"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}