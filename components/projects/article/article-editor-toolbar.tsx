"use client";

import * as React from "react";
import type { Editor } from "@tiptap/react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Link as LinkIcon,
  Undo2,
  Redo2,
  List,
  ListOrdered,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Quote,
  Code,
  FileCode,
  Highlighter,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Subscript,
  Superscript,
  Minus,
  ChevronDown,
  Palette,
  Type,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { FONT_FAMILY_OPTIONS, fontFamilyLabel } from "@/lib/editor/fonts";

export interface ArticleEditorToolbarProps {
  editor: Editor | null;
}

const FONT_SIZES = [
  { label: "Small", value: "0.875em" },
  { label: "Normal", value: "1em" },
  { label: "Medium", value: "1.125em" },
  { label: "Large", value: "1.25em" },
  { label: "XL", value: "1.5em" },
  { label: "2XL", value: "1.875em" },
  { label: "3XL", value: "2.25em" },
];

const TEXT_COLORS = [
  { label: "Default", value: "" },
  { label: "Primary", value: "hsl(var(--primary))" },
  { label: "Muted", value: "hsl(var(--muted-foreground))" },
  { label: "Red", value: "#ef4444" },
  { label: "Orange", value: "#f97316" },
  { label: "Amber", value: "#f59e0b" },
  { label: "Green", value: "#22c55e" },
  { label: "Blue", value: "#3b82f6" },
  { label: "Violet", value: "#8b5cf6" },
  { label: "Pink", value: "#ec4899" },
];

function Divider() {
  return <div className="h-5 w-px bg-border/30 mx-0.5 shrink-0" />;
}

function ToolBtn({
  onClick,
  active,
  disabled,
  title,
  children,
}: {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Button
      variant="ghost"
      size="icon"
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "h-7 w-7 rounded cursor-pointer shrink-0 transition-colors",
        active
          ? "text-primary bg-primary/10 hover:bg-primary/15"
          : "text-muted-foreground hover:text-foreground hover:bg-secondary/40"
      )}
    >
      {children}
    </Button>
  );
}

export function ArticleEditorToolbar({ editor }: ArticleEditorToolbarProps) {
  if (!editor) return null;

  const getHeadingLabel = () => {
    if (editor.isActive("heading", { level: 1 })) return "H1";
    if (editor.isActive("heading", { level: 2 })) return "H2";
    if (editor.isActive("heading", { level: 3 })) return "H3";
    if (editor.isActive("heading", { level: 4 })) return "H4";
    return "¶";
  };

  const addLink = () => {
    const prev = editor.getAttributes("link").href;
    const url = window.prompt("Enter URL:", prev);
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };

  const currentColor = editor.getAttributes("textStyle").color ?? "";
  const currentFont = editor.getAttributes("textStyle").fontFamily ?? "";

  return (
    <div className="flex items-center gap-0.5 px-3 py-1.5 flex-wrap bg-card/10 select-none overflow-x-auto">

      {/* Undo / Redo */}
      <ToolBtn onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} title="Undo">
        <Undo2 className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} title="Redo">
        <Redo2 className="h-3.5 w-3.5" />
      </ToolBtn>

      <Divider />

      {/* Block style dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            type="button"
            className="h-7 px-2 text-xs font-semibold rounded gap-1 text-foreground hover:bg-secondary/40 cursor-pointer shrink-0 focus-visible:ring-0"
          >
            <Type className="h-3.5 w-3.5 opacity-60" />
            <span className="w-5 text-center">{getHeadingLabel()}</span>
            <ChevronDown className="h-3 w-3 opacity-40" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-44 font-sans">
          <DropdownMenuItem onClick={() => editor.chain().focus().setParagraph().run()} className="text-xs gap-2">
            Normal text
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} className="text-xs gap-2 font-bold">
            <Heading1 className="h-3.5 w-3.5" /> Heading 1
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className="text-xs gap-2 font-semibold">
            <Heading2 className="h-3.5 w-3.5" /> Heading 2
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} className="text-xs gap-2 font-medium">
            <Heading3 className="h-3.5 w-3.5" /> Heading 3
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()} className="text-xs gap-2">
            <Heading4 className="h-3.5 w-3.5" /> Heading 4
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Font size dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            type="button"
            className="h-7 px-2 text-xs font-semibold rounded gap-1 text-foreground hover:bg-secondary/40 cursor-pointer shrink-0 focus-visible:ring-0"
          >
            <span>Size</span>
            <ChevronDown className="h-3 w-3 opacity-40" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-36 font-sans">
          {FONT_SIZES.map(({ label, value }) => (
            <DropdownMenuItem
              key={value}
              className="text-xs gap-2"
              onClick={() => {
                if (value) {
                  editor.chain().focus().setMark("textStyle", { fontSize: value } as Record<string, unknown>).run();
                } else {
                  editor.chain().focus().unsetMark("textStyle").run();
                }
              }}
            >
              <span style={{ fontSize: value }}>{label}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Font family dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            type="button"
            className="h-7 px-2 text-xs font-semibold rounded gap-1 text-foreground hover:bg-secondary/40 cursor-pointer shrink-0 focus-visible:ring-0"
          >
            <span className="max-w-20 truncate">{fontFamilyLabel(currentFont)}</span>
            <ChevronDown className="h-3 w-3 opacity-40" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-48 font-sans max-h-80 overflow-y-auto">
          {FONT_FAMILY_OPTIONS.map(({ label, value }) => (
            <DropdownMenuItem
              key={label}
              className="text-xs gap-2"
              style={{ fontFamily: value || undefined }}
              onClick={() => {
                if (value) {
                  editor.chain().focus().setFontFamily(value).run();
                } else {
                  editor.chain().focus().unsetFontFamily().run();
                }
              }}
            >
              {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <Divider />

      {/* Bold / Italic / Underline / Strikethrough */}
      <ToolBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")} title="Bold (⌘B)">
        <Bold className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")} title="Italic (⌘I)">
        <Italic className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive("underline")} title="Underline (⌘U)">
        <Underline className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive("strike")} title="Strikethrough">
        <Strikethrough className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().toggleHighlight().run()} active={editor.isActive("highlight")} title="Highlight">
        <Highlighter className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().toggleSubscript().run()} active={editor.isActive("subscript")} title="Subscript">
        <Subscript className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().toggleSuperscript().run()} active={editor.isActive("superscript")} title="Superscript">
        <Superscript className="h-3.5 w-3.5" />
      </ToolBtn>

      <Divider />

      {/* Text color */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            type="button"
            title="Text color"
            className="h-7 w-7 rounded cursor-pointer hover:bg-secondary/40 text-muted-foreground hover:text-foreground shrink-0 relative focus-visible:ring-0"
          >
            <Palette className="h-3.5 w-3.5" />
            {currentColor && (
              <span
                className="absolute bottom-1 left-1/2 -translate-x-1/2 h-1 w-4 rounded-full"
                style={{ backgroundColor: currentColor }}
              />
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-40 font-sans p-2">
          <div className="grid grid-cols-5 gap-1.5">
            {TEXT_COLORS.map(({ label, value }) => (
              <button
                key={label}
                title={label}
                onClick={() =>
                  value
                    ? editor.chain().focus().setColor(value).run()
                    : editor.chain().focus().unsetColor().run()
                }
                className={cn(
                  "h-6 w-6 rounded-md border border-border/30 cursor-pointer hover:scale-110 transition-transform",
                  !value && "bg-foreground/10 text-[9px] font-bold text-foreground flex items-center justify-center"
                )}
                style={value ? { backgroundColor: value } : undefined}
              >
                {!value && "A"}
              </button>
            ))}
          </div>
        </DropdownMenuContent>
      </DropdownMenu>

      <Divider />

      {/* Alignment */}
      <ToolBtn onClick={() => editor.chain().focus().setTextAlign("left").run()} active={editor.isActive({ textAlign: "left" })} title="Align left">
        <AlignLeft className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().setTextAlign("center").run()} active={editor.isActive({ textAlign: "center" })} title="Align center">
        <AlignCenter className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().setTextAlign("right").run()} active={editor.isActive({ textAlign: "right" })} title="Align right">
        <AlignRight className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().setTextAlign("justify").run()} active={editor.isActive({ textAlign: "justify" })} title="Justify">
        <AlignJustify className="h-3.5 w-3.5" />
      </ToolBtn>

      <Divider />

      {/* Lists, quote, code, HR */}
      <ToolBtn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive("bulletList")} title="Bullet list">
        <List className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive("orderedList")} title="Numbered list">
        <ListOrdered className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive("blockquote")} title="Blockquote">
        <Quote className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive("code")} title="Inline code">
        <Code className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={editor.isActive("codeBlock")} title="Code block">
        <FileCode className="h-3.5 w-3.5" />
      </ToolBtn>
      <ToolBtn onClick={() => editor.chain().focus().setHorizontalRule().run()} title="Horizontal rule">
        <Minus className="h-3.5 w-3.5" />
      </ToolBtn>

      <Divider />

      {/* Link */}
      <ToolBtn onClick={addLink} active={editor.isActive("link")} title="Insert link">
        <LinkIcon className="h-3.5 w-3.5" />
      </ToolBtn>
    </div>
  );
}
