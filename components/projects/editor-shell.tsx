"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Eye, Maximize2, Minimize2, Save, AlertTriangle } from "lucide-react";

/**
 * Shared editor shell — the layout skeleton reused by every project editor.
 *
 * Encapsulates the fixed editor chrome (header bar with save/focus/preview
 * controls, optional sticky format toolbar, scrolling main workspace with
 * optional left + right panels or a tabbed right rail, optional footer) so each
 * project editor only supplies its own body content and tab panels.
 *
 * `height` is switchable by config: `"free"` (default, fills the remaining
 * viewport) or `"fixed"` (fills the whole viewport, used in focus mode).
 */
export type EditorSaveStatus =
  | { label: string; icon: "saving" | "ok" | "idle" | "error" };

export interface EditorShellTab {
  id: string;
  label: string;
  content: React.ReactNode;
}

export interface EditorShellProps {
  /** Small eyebrow above the project name (e.g. "Article Project"). */
  eyebrow: string;
  projectName: string;
  badge?: string;
  /** Header actions rendered before the save/focus/preview cluster. */
  headerActions?: React.ReactNode;
  saveStatus?: EditorSaveStatus;
  onSave?: () => void;
  saveLabel?: string;
  focusMode: boolean;
  onFocusModeChange: (focused: boolean) => void;
  onPreviewToggle: () => void;
  /** Sticky format toolbar rendered under the header. */
  toolbar?: React.ReactNode;
  /** Optional source/inspector rail on the left (hidden in focus mode). */
  leftPanel?: React.ReactNode;
  /** The editor body — scrolls independently. */
  center: React.ReactNode;
  /** Right rail tabs (hidden in focus mode). */
  tabs?: EditorShellTab[];
  /** Optional footer bar under the workspace. */
  footer?: React.ReactNode;
  /** Height behaviour: fills remaining viewport ("free") or pins full ("fixed"). */
  height?: "free" | "fixed";
}

export function EditorShell({
  eyebrow,
  projectName,
  badge,
  headerActions,
  saveStatus,
  onSave,
  saveLabel = "Save",
  focusMode,
  onFocusModeChange,
  onPreviewToggle,
  toolbar,
  leftPanel,
  center,
  tabs = [],
  footer,
  height = "free",
}: EditorShellProps) {
  const [activeTab, setActiveTab] = React.useState<string>(tabs[0]?.id ?? "");
  const [leftOpen, setLeftOpen] = React.useState<boolean>(true);

  // Reset the active tab when the tab set changes (e.g. a new project mounts).
  React.useEffect(() => {
    if (!tabs.some((tab) => tab.id === activeTab)) {
      setActiveTab(tabs[0]?.id ?? "");
    }
  }, [tabs, activeTab]);

  const activeContent = tabs.find((tab) => tab.id === activeTab)?.content;

  return (
    <div
      className={cn(
        "flex flex-col w-full bg-background transition-all duration-300",
        height === "fixed"
          ? "h-full"
          : focusMode
            ? "fixed inset-0 z-50 h-full"
            : "h-[calc(100vh-4rem)]"
      )}
    >
      {/* Editor Header Bar */}
      <div className="h-14 border-b border-border/40 flex items-center justify-between px-4 md:px-8 shrink-0 bg-background/95 backdrop-blur z-20">
        <div className="flex items-center gap-3">
          {leftPanel && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLeftOpen((open) => !open)}
              className="h-9 w-9 p-0 hover:bg-secondary/40 border-border/40 rounded-lg cursor-pointer text-muted-foreground hover:text-foreground shrink-0 lg:hidden"
              title={leftOpen ? "Hide source panel" : "Show source panel"}
            >
              <span className="text-xs font-extrabold leading-none">☰</span>
            </Button>
          )}
          <div className="flex flex-col text-left">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider leading-none">{eyebrow}</span>
            <span className="font-bold text-sm text-foreground mt-1 truncate max-w-[220px] sm:max-w-sm">{projectName}</span>
          </div>
          {badge && (
            <Badge variant="outline" className="text-[10px] bg-secondary/30 border-border/40 px-2 py-0.5 rounded-sm shrink-0">
              {badge}
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2.5 shrink-0">{headerActions}</div>
          {saveStatus && (
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground bg-secondary/15 border border-border/10 px-2.5 py-1 rounded-lg">
              {saveStatus.icon === "saving" && (
                <Save className="h-3.5 w-3.5 text-primary animate-spin" />
              )}
              {saveStatus.icon === "error" && (
                <AlertTriangle className="h-3.5 w-3.5 text-destructive" />
              )}
              {saveStatus.icon === "ok" && <Save className="h-3.5 w-3.5 text-success" />}
              {saveStatus.icon === "idle" && (
                <Save className="h-3.5 w-3.5 text-muted-foreground/60" />
              )}
              <span>{saveStatus.label}</span>
            </div>
          )}

          {onSave && (
            <Button
              onClick={onSave}
              size="sm"
              variant="outline"
              className="h-9 font-semibold text-xs border-border/40 text-foreground hover:bg-secondary/40 rounded-lg gap-1.5 cursor-pointer shrink-0"
              title={`${saveLabel} now`}
            >
              <Save className="h-3.5 w-3.5" />
              {saveLabel}
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() => onFocusModeChange(!focusMode)}
            className="h-9 w-9 p-0 hover:bg-secondary/40 border-border/40 rounded-lg cursor-pointer text-muted-foreground hover:text-foreground shrink-0"
            title={focusMode ? "Exit Focus Mode" : "Enter Focus Mode"}
          >
            {focusMode ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>

          <Button
            onClick={onPreviewToggle}
            size="sm"
            className="h-9 font-semibold text-xs bg-primary text-primary-foreground hover:bg-primary/95 rounded-lg gap-1.5 cursor-pointer shadow-sm shadow-primary/10"
          >
            <Eye className="h-3.5 w-3.5" />
            Preview Mode
          </Button>
        </div>
      </div>

      {/* Sticky Toolbar */}
      {toolbar && (
        <div className="sticky top-0 z-10 shrink-0 border-b border-border/40 bg-background/98 backdrop-blur">
          {toolbar}
        </div>
      )}

      {/* Main workspace — fills remaining height, panels scroll independently */}
      <div className="flex flex-1 min-h-0 w-full">
        {/* Left: source panel */}
        {leftPanel && leftOpen && !focusMode && (
          <div className="hidden lg:block h-full overflow-y-auto border-r border-border/40 shrink-0">
            {leftPanel}
          </div>
        )}

        {/* Center: editor body — scrolls independently */}
        <div className="flex-1 min-w-0 overflow-y-auto flex flex-col items-center bg-background select-text">
          {center}
        </div>

        {/* Right: tabbed rail — scrolls independently */}
        {tabs.length > 0 && !focusMode && (
          <aside className="w-72 border-l border-border/40 bg-card/15 flex flex-col h-full shrink-0 select-none">
            <div className="flex border-b border-border/10 p-2 bg-secondary/10 shrink-0">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex-1 py-1.5 text-xs font-bold text-center rounded-md transition-all cursor-pointer",
                    activeTab === tab.id
                      ? "bg-card text-foreground border border-border/20 shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto">{activeContent}</div>
          </aside>
        )}
      </div>

      {/* Footer */}
      {footer && (
        <div className="border-t border-border/40 shrink-0 bg-background/95">{footer}</div>
      )}
    </div>
  );
}