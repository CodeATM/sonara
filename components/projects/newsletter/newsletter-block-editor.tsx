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
  verticalListSortingStrategy,
  arrayMove,
  useSortable,
} from "@dnd-kit/sortable";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { CSS } from "@dnd-kit/utilities";
import type {
  NewsletterBlock,
  NewsletterBlockType,
  NewsletterDocument,
} from "@/types/newsletter";
import { createBlock } from "@/types/newsletter";
import type { Tweet } from "@/types/tweets";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  GripVertical,
  Plus,
  Trash2,
  ChevronDown,
  Type,
  Image,
  Quote,
  List,
  Minus,
  Zap,
  Bell,
  AtSign,
  Space,
  AlignLeft,
  Bold,
  Italic,
  Link,
  Heading1,
  Heading2,
  Heading3,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ── Individual block renderers ─────────────────────────────────────────────

interface BlockEditorProps {
  block: NewsletterBlock;
  onChange: (block: NewsletterBlock) => void;
}

function BlockEditorContent({ block, onChange }: BlockEditorProps) {
  switch (block.type) {
    case "heading":
      return (
        <div className="space-y-2">
          <div className="flex gap-2">
            {([1, 2, 3] as const).map((level) => (
              <Button
                key={level}
                size="sm"
                variant={block.level === level ? "default" : "ghost"}
                className="h-6 px-2 text-xs"
                onClick={() => onChange({ ...block, level })}
              >
                H{level}
              </Button>
            ))}
          </div>
          <Input
            value={block.content}
            onChange={(e) => onChange({ ...block, content: e.target.value })}
            placeholder="Section heading..."
            className={cn(
              "border-0 bg-transparent focus-visible:ring-0 shadow-none p-0",
              block.level === 1 ? "text-2xl font-extrabold" : block.level === 2 ? "text-xl font-bold" : "text-lg font-semibold"
            )}
          />
        </div>
      );

    case "paragraph":
      return (
        <div>
          {/* Mini toolbar */}
          <div className="flex items-center gap-0.5 mb-2 pb-2 border-b border-border/10">
            {[
              { icon: Bold, label: "Bold" },
              { icon: Italic, label: "Italic" },
              { icon: Link, label: "Link" },
              { icon: AlignLeft, label: "Align" },
            ].map(({ icon: Icon, label }) => (
              <Button key={label} size="icon" variant="ghost" className="h-6 w-6 text-muted-foreground/60 hover:text-foreground" title={label}>
                <Icon className="h-3 w-3" />
              </Button>
            ))}
          </div>
          <Textarea
            value={block.content.replace(/<[^>]+>/g, "")}
            onChange={(e) => onChange({ ...block, content: `<p>${e.target.value}</p>` })}
            placeholder="Write a paragraph..."
            className="border-0 bg-transparent focus-visible:ring-0 shadow-none p-0 resize-none text-sm leading-relaxed min-h-[80px]"
          />
        </div>
      );

    case "image":
      return (
        <div className="space-y-2">
          <Input
            value={block.src}
            onChange={(e) => onChange({ ...block, src: e.target.value })}
            placeholder="Image URL..."
            className="text-sm"
          />
          <Input
            value={block.alt}
            onChange={(e) => onChange({ ...block, alt: e.target.value })}
            placeholder="Alt text..."
            className="text-sm"
          />
          <Input
            value={block.caption ?? ""}
            onChange={(e) => onChange({ ...block, caption: e.target.value })}
            placeholder="Caption (optional)..."
            className="text-sm"
          />
          {block.src && (
            <img src={block.src} alt={block.alt} className="w-full rounded-lg mt-2 object-cover max-h-64" />
          )}
        </div>
      );

    case "quote":
      return (
        <div className="space-y-2 border-l-4 border-primary/40 pl-4">
          <Textarea
            value={block.content}
            onChange={(e) => onChange({ ...block, content: e.target.value })}
            placeholder="Quote text..."
            className="border-0 bg-transparent focus-visible:ring-0 shadow-none p-0 resize-none text-sm italic min-h-[60px]"
          />
          <Input
            value={block.attribution ?? ""}
            onChange={(e) => onChange({ ...block, attribution: e.target.value })}
            placeholder="Attribution (e.g., Author Name)..."
            className="text-xs border-border/20"
          />
        </div>
      );

    case "list":
      return (
        <div className="space-y-2">
          <div className="flex gap-2 mb-1">
            <Button size="sm" variant={!block.ordered ? "default" : "ghost"} className="h-6 px-2 text-xs" onClick={() => onChange({ ...block, ordered: false })}>• Bullets</Button>
            <Button size="sm" variant={block.ordered ? "default" : "ghost"} className="h-6 px-2 text-xs" onClick={() => onChange({ ...block, ordered: true })}>1. Numbered</Button>
          </div>
          {block.items.map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground w-4 shrink-0">{block.ordered ? `${i + 1}.` : "•"}</span>
              <Input
                value={item}
                onChange={(e) => {
                  const items = [...block.items];
                  items[i] = e.target.value;
                  onChange({ ...block, items });
                }}
                placeholder={`Item ${i + 1}...`}
                className="text-sm h-7 border-border/20"
              />
              <Button size="icon" variant="ghost" className="h-6 w-6 text-muted-foreground/50 hover:text-destructive shrink-0" onClick={() => {
                const items = block.items.filter((_, j) => j !== i);
                onChange({ ...block, items: items.length ? items : [""] });
              }}>
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          ))}
          <Button size="sm" variant="ghost" className="h-7 text-xs text-muted-foreground gap-1" onClick={() => onChange({ ...block, items: [...block.items, ""] })}>
            <Plus className="h-3 w-3" /> Add item
          </Button>
        </div>
      );

    case "divider":
      return <hr className="border-border/30 my-2" />;

    case "cta":
      return (
        <div className="space-y-2 p-3 bg-primary/5 rounded-lg border border-primary/20">
          <Input value={block.description ?? ""} onChange={(e) => onChange({ ...block, description: e.target.value })} placeholder="Description text (optional)..." className="text-sm" />
          <div className="flex gap-2">
            <Input value={block.label} onChange={(e) => onChange({ ...block, label: e.target.value })} placeholder="Button label..." className="text-sm flex-1" />
            <Input value={block.href} onChange={(e) => onChange({ ...block, href: e.target.value })} placeholder="URL..." className="text-sm flex-1" />
          </div>
          <div className="flex justify-center pt-1">
            <span className="bg-primary text-primary-foreground px-5 py-2 rounded-md text-sm font-semibold">
              {block.label || "Button"}
            </span>
          </div>
        </div>
      );

    case "callout":
      return (
        <div className="flex gap-2 p-3 bg-secondary/30 rounded-lg border border-border/20">
          <Input value={block.emoji ?? ""} onChange={(e) => onChange({ ...block, emoji: e.target.value })} className="w-12 h-8 text-center text-lg border-border/20 p-0" maxLength={2} />
          <Textarea
            value={block.content}
            onChange={(e) => onChange({ ...block, content: e.target.value })}
            placeholder="Callout text..."
            className="flex-1 border-0 bg-transparent focus-visible:ring-0 shadow-none p-0 text-sm resize-none min-h-[60px]"
          />
        </div>
      );

    case "source_reference":
      return (
        <div className="p-3 bg-secondary/20 rounded-lg border border-border/20 space-y-2">
          <div className="flex items-center gap-2 text-xs text-muted-foreground font-semibold">
            <AtSign className="h-3 w-3" />
            {block.authorHandle || "handle"} · {block.authorName || "Author"}
          </div>
          <p className="text-sm italic text-muted-foreground">&ldquo;{block.text || "Tweet content..."}&rdquo;</p>
        </div>
      );

    case "spacer":
      return (
        <div className="flex items-center gap-3">
          <div className="flex-1 border-t border-dashed border-border/30" />
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Spacer: {block.height}px</span>
            <Input
              type="range"
              min={8}
              max={80}
              value={block.height}
              onChange={(e) => onChange({ ...block, height: Number(e.target.value) })}
              className="w-24 h-5 cursor-pointer"
            />
          </div>
          <div className="flex-1 border-t border-dashed border-border/30" />
        </div>
      );

    case "footer":
      return (
        <Textarea
          value={block.content}
          onChange={(e) => onChange({ ...block, content: e.target.value })}
          placeholder="Footer text..."
          className="border-border/20 text-xs text-muted-foreground resize-none min-h-[48px]"
        />
      );

    default:
      return <p className="text-xs text-muted-foreground">Unknown block type</p>;
  }
}

// ── Sortable block wrapper ──────────────────────────────────────────────────

const BLOCK_ICONS: Record<NewsletterBlockType, React.ElementType> = {
  heading: Heading2, paragraph: AlignLeft, image: Image, quote: Quote, list: List,
  divider: Minus, cta: Zap, callout: Bell, source_reference: AtSign, spacer: Space, footer: Type,
};

interface SortableBlockProps {
  block: NewsletterBlock;
  onChange: (b: NewsletterBlock) => void;
  onDelete: () => void;
}

function SortableBlock({ block, onChange, onDelete }: SortableBlockProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: block.id });
  const style = { transform: CSS.Transform.toString(transform), transition };
  const Icon = BLOCK_ICONS[block.type] ?? Type;

  return (
    <div ref={setNodeRef} style={style} className={cn("group relative", isDragging && "opacity-50 z-50")}>
      <div className={cn(
        "rounded-xl border transition-all duration-150 bg-card p-4",
        "border-border/15 hover:border-border/40"
      )}>
        {/* Block toolbar */}
        <div className="flex items-center gap-1.5 mb-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing text-muted-foreground/40 hover:text-muted-foreground p-0.5"
          >
            <GripVertical className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground/60 uppercase tracking-wide">
            <Icon className="h-3 w-3" />
            {block.type.replace("_", " ")}
          </div>
          <Button
            size="icon"
            variant="ghost"
            className="h-6 w-6 text-muted-foreground/40 hover:text-destructive ml-auto"
            onClick={onDelete}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
        <BlockEditorContent block={block} onChange={onChange} />
      </div>
    </div>
  );
}

// ── Block picker ────────────────────────────────────────────────────────────

const BLOCK_OPTIONS: { type: NewsletterBlockType; label: string; icon: React.ElementType }[] = [
  { type: "heading", label: "Heading", icon: Heading2 },
  { type: "paragraph", label: "Paragraph", icon: AlignLeft },
  { type: "image", label: "Image", icon: Image },
  { type: "quote", label: "Quote", icon: Quote },
  { type: "list", label: "List", icon: List },
  { type: "divider", label: "Divider", icon: Minus },
  { type: "cta", label: "CTA / Button", icon: Zap },
  { type: "callout", label: "Callout", icon: Bell },
  { type: "source_reference", label: "Source Reference", icon: AtSign },
  { type: "spacer", label: "Spacer", icon: Space },
  { type: "footer", label: "Footer", icon: Type },
];

// ── Main block editor ───────────────────────────────────────────────────────

interface NewsletterBlockEditorProps {
  document: NewsletterDocument;
  onChange: (doc: NewsletterDocument) => void;
  tweets?: Tweet[];
}

export function NewsletterBlockEditor({ document, onChange, tweets = [] }: NewsletterBlockEditorProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = document.blocks.findIndex((b) => b.id === active.id);
    const newIdx = document.blocks.findIndex((b) => b.id === over.id);
    const newBlocks = arrayMove(document.blocks, oldIdx, newIdx).map((b, i) => ({ ...b, order: i }));
    onChange({ ...document, blocks: newBlocks });
  };

  const addBlock = (type: NewsletterBlockType) => {
    const newBlock = createBlock(type, document.blocks.length);
    onChange({ ...document, blocks: [...document.blocks, newBlock] });
  };

  const updateBlock = (id: string, updated: NewsletterBlock) => {
    onChange({
      ...document,
      blocks: document.blocks.map((b) => (b.id === id ? updated : b)),
    });
  };

  const deleteBlock = (id: string) => {
    onChange({
      ...document,
      blocks: document.blocks.filter((b) => b.id !== id).map((b, i) => ({ ...b, order: i })),
    });
  };

  return (
    <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col items-center">
      <div className="w-full max-w-2xl space-y-3">
        {/* Document title */}
        <Input
          value={document.title}
          onChange={(e) => onChange({ ...document, title: e.target.value })}
          placeholder="Newsletter title..."
          className="border-0 bg-transparent focus-visible:ring-0 shadow-none p-0 text-xl font-bold text-foreground placeholder:text-muted-foreground/40 h-auto"
        />

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={document.blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
            {document.blocks
              .slice()
              .sort((a, b) => a.order - b.order)
              .map((block) => (
                <SortableBlock
                  key={block.id}
                  block={block}
                  onChange={(updated) => updateBlock(block.id, updated)}
                  onDelete={() => deleteBlock(block.id)}
                />
              ))}
          </SortableContext>
        </DndContext>

        {/* Add block button */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="w-full flex items-center justify-center gap-2 py-4 rounded-xl border border-dashed border-border/30 text-muted-foreground/50 hover:border-border/60 hover:text-muted-foreground transition-all text-xs font-semibold cursor-pointer">
              <Plus className="h-4 w-4" />
              Add block
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="center" className="w-52 font-sans">
            {BLOCK_OPTIONS.map(({ type, label, icon: Icon }) => (
              <DropdownMenuItem key={type} className="text-xs gap-2" onClick={() => addBlock(type)}>
                <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                {label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
