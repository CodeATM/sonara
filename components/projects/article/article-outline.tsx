"use client";

import * as React from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Plus, GripVertical, Trash2, Edit2, Check, X } from "lucide-react";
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
  onAddSection: () => void;
  onDeleteSection: (pos: number) => void;
  onRenameSection: (pos: number, text: string) => void;
  /** Move a section (by its index among level>=2 headings) to another slot. */
  onMoveSection: (fromIndex: number, toIndex: number) => void;
}

interface OutlineRowProps {
  heading: HeadingItem;
  idx: number;
  isEditing: boolean;
  editValue: string;
  onEditValueChange: (value: string) => void;
  onStartRename: () => void;
  onSaveRename: () => void;
  onCancelRename: () => void;
  onNavigate: () => void;
  onDelete: () => void;
}

function OutlineRow({
  heading,
  idx,
  isEditing,
  editValue,
  onEditValueChange,
  onStartRename,
  onSaveRename,
  onCancelRename,
  onNavigate,
  onDelete,
}: OutlineRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: String(heading.pos) });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={() => !isEditing && !isDragging && onNavigate()}
      className={cn(
        "group flex items-center justify-between rounded-lg py-2 px-2 hover:bg-secondary/40 cursor-pointer transition-colors border border-transparent",
        isDragging && "opacity-50 cursor-grabbing",
        heading.level === 2 && "pl-5",
        heading.level === 3 && "pl-8"
      )}
    >
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing text-muted-foreground/30 hover:text-muted-foreground transition-colors p-0.5 rounded shrink-0"
          aria-label="Drag to reorder section"
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical className="h-3.5 w-3.5" />
        </button>

        <span className="text-[9px] font-extrabold text-muted-foreground/40 shrink-0 select-none">
          {String(idx + 1).padStart(2, "0")}
        </span>

        {isEditing ? (
          <Input
            value={editValue}
            onChange={(e) => onEditValueChange(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === "Enter") onSaveRename();
              if (e.key === "Escape") onCancelRename();
            }}
            className="h-7 text-xs bg-background focus-visible:ring-primary/45 rounded py-0.5 px-1.5 flex-1"
            autoFocus
          />
        ) : (
          <span
            className={cn(
              "truncate",
              heading.level === 2
                ? "font-semibold text-muted-foreground text-xs"
                : "font-medium text-muted-foreground text-[11px]"
            )}
          >
            {heading.text || "Untitled Section"}
          </span>
        )}
      </div>

      {/* Inline Action controls */}
      <div className="flex items-center gap-1 shrink-0 ml-2">
        {isEditing ? (
          <>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSaveRename();
              }}
              className="p-1 rounded hover:bg-success/15 text-success transition-colors cursor-pointer"
            >
              <Check className="h-3 w-3 stroke-[3]" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onCancelRename();
              }}
              className="p-1 rounded hover:bg-destructive/15 text-destructive transition-colors cursor-pointer"
            >
              <X className="h-3 w-3 stroke-[3]" />
            </button>
          </>
        ) : (
          <>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onStartRename();
              }}
              className="p-1 rounded hover:bg-secondary text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              title="Rename"
            >
              <Edit2 className="h-3 w-3" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              title="Delete section"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export function ArticleOutline({
  headings,
  onNavigate,
  onAddSection,
  onDeleteSection,
  onRenameSection,
  onMoveSection,
}: ArticleOutlineProps) {
  const [editingPos, setEditingPos] = React.useState<number | null>(null);
  const [editValue, setEditValue] = React.useState<string>("");

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const title = headings.find((h) => h.level === 1);
  const sections = headings.filter((h) => h.level >= 2);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = sections.findIndex((s) => String(s.pos) === active.id);
    const newIndex = sections.findIndex((s) => String(s.pos) === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    onMoveSection(oldIndex, newIndex);
  };

  const handleSaveRename = (heading: HeadingItem) => {
    const text = editValue.trim();
    setEditingPos(null);
    if (text && text !== heading.text) onRenameSection(heading.pos, text);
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
          {title && (
            <div className="flex items-center justify-between rounded-lg py-2 px-2 bg-secondary/20 border border-border/10">
              <span className="truncate font-bold text-foreground text-xs">{title.text || "Untitled"}</span>
              <span className="text-[9px] font-bold text-muted-foreground/60 uppercase tracking-wider shrink-0 ml-2">Title</span>
            </div>
          )}

          {sections.length === 0 ? (
            <p className="text-xs text-muted-foreground py-6 text-center italic">Add a section heading to start outlining.</p>
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={sections.map((s) => String(s.pos))} strategy={verticalListSortingStrategy}>
                <div className="space-y-1">
                  {sections.map((h, idx) => (
                    <OutlineRow
                      key={h.pos}
                      heading={h}
                      idx={idx}
                      isEditing={editingPos === h.pos}
                      editValue={editValue}
                      onEditValueChange={setEditValue}
                      onStartRename={() => {
                        setEditingPos(h.pos);
                        setEditValue(h.text);
                      }}
                      onSaveRename={() => handleSaveRename(h)}
                      onCancelRename={() => setEditingPos(null)}
                      onNavigate={() => onNavigate(h.pos)}
                      onDelete={() => onDeleteSection(h.pos)}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </div>
      )}

      {/* New section button at bottom */}
      <button
        onClick={onAddSection}
        className="w-full py-2 border border-dashed border-border/40 hover:border-primary/40 rounded-lg text-xs font-semibold text-muted-foreground hover:text-primary hover:bg-primary/[0.01] transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-2"
      >
        <Plus className="h-3.5 w-3.5" />
        New Section...
      </button>
    </div>
  );
}
