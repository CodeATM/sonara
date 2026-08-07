"use client";

import * as React from "react";
import { Plus, GripVertical, Trash2, Edit2, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface HeadingItem {
  text: string;
  level: number;
  pos: number;
}

export interface ArticleOutlineProps {
  headings: HeadingItem[];
  onNavigate: (pos: number) => void;
}

export function ArticleOutline({ headings, onNavigate }: ArticleOutlineProps) {
  const [editingPos, setEditingPos] = React.useState<number | null>(null);
  const [editValue, setEditValue] = React.useState<string>("");

  const handleStartRename = (h: HeadingItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingPos(h.pos);
    setEditValue(h.text);
  };

  const handleSaveRename = (h: HeadingItem, e: React.MouseEvent) => {
    e.stopPropagation();
    // In production this would update the editor content node text, in mock we clear editing state
    setEditingPos(null);
  };

  const handleDeleteSection = (h: HeadingItem, e: React.MouseEvent) => {
    e.stopPropagation();
    // Mock delete action
  };

  return (
    <div className="p-4 space-y-4 font-sans select-none">
      <div className="flex items-center justify-between border-b border-border/10 pb-2">
        <span className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider block">Document Outline</span>
      </div>

      {headings.length === 0 ? (
        <p className="text-xs text-muted-foreground py-6 text-center italic">No headings found in document. Add headers to generate outline.</p>
      ) : (
        <div className="space-y-1">
          {headings.map((h, idx) => {
            const isEditing = editingPos === h.pos;

            return (
              <div
                key={idx}
                onClick={() => !isEditing && onNavigate(h.pos)}
                className={cn(
                  "group flex items-center justify-between rounded-lg py-2 px-2 hover:bg-secondary/40 cursor-pointer transition-colors border border-transparent",
                  h.level === 1 && "font-bold text-foreground text-xs",
                  h.level === 2 && "font-semibold text-muted-foreground text-xs pl-5",
                  h.level === 3 && "font-medium text-muted-foreground text-[11px] pl-8"
                )}
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  {/* Grip drag handle icon */}
                  <GripVertical className="h-3.5 w-3.5 text-muted-foreground/30 shrink-0 cursor-grab opacity-0 group-hover:opacity-100 transition-opacity" />
                  
                  {isEditing ? (
                    <Input
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      className="h-7 text-xs bg-background focus-visible:ring-primary/45 rounded py-0.5 px-1.5 flex-1"
                      autoFocus
                    />
                  ) : (
                    <span className="truncate">{h.text || "Untitled Section"}</span>
                  )}
                </div>

                {/* Inline Action controls */}
                <div className="flex items-center gap-1 shrink-0 ml-2">
                  {isEditing ? (
                    <>
                      <button
                        onClick={(e) => handleSaveRename(h, e)}
                        className="p-1 rounded hover:bg-success/15 text-success transition-colors cursor-pointer"
                      >
                        <Check className="h-3 w-3 stroke-[3]" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingPos(null);
                        }}
                        className="p-1 rounded hover:bg-destructive/15 text-destructive transition-colors cursor-pointer"
                      >
                        <X className="h-3 w-3 stroke-[3]" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={(e) => handleStartRename(h, e)}
                        className="p-1 rounded hover:bg-secondary text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        title="Rename"
                      >
                        <Edit2 className="h-3 w-3" />
                      </button>
                      <button
                        onClick={(e) => handleDeleteSection(h, e)}
                        className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* New section button at bottom */}
      <button className="w-full py-2 border border-dashed border-border/40 hover:border-primary/40 rounded-lg text-xs font-semibold text-muted-foreground hover:text-primary hover:bg-primary/[0.01] transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-2">
        <Plus className="h-3.5 w-3.5" />
        New Section...
      </button>

    </div>
  );
}
