"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Combobox } from "@/components/ui/combobox";
import { cn } from "@/lib/utils";
import { useCollections } from "@/hooks/use-collections";
import { useCreateProject } from "@/hooks/use-projects";
import type { ProjectType } from "@/types/projects";
import {
  FileText,
  AlignLeft,
  Mail,
  Mic2,
  Loader2,
} from "lucide-react";

interface ProjectTypeOption {
  type: ProjectType;
  label: string;
  description: string;
  icon: React.ElementType;
  accent: string;
}

const PROJECT_TYPES: ProjectTypeOption[] = [
  {
    type: "article",
    label: "Article",
    description: "Long-form editorial content",
    icon: FileText,
    accent: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  },
  {
    type: "twitter_thread",
    label: "Thread",
    description: "Multi-post social narrative",
    icon: AlignLeft,
    accent: "text-amber-400 bg-amber-400/10 border-amber-400/20",
  },
  {
    type: "newsletter",
    label: "Newsletter",
    description: "Email publication edition",
    icon: Mail,
    accent: "text-sky-600 bg-sky-600/10 border-sky-600/20 dark:text-sky-400 dark:bg-sky-400/10 dark:border-sky-400/20",
  },
  {
    type: "podcast",
    label: "Podcast",
    description: "Audio studio episode",
    icon: Mic2,
    accent: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
  },
];

interface NewProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Collection pre-selected when the dialog opens. */
  initialCollectionId?: string;
  /** Collection scope for invalidating "projects powered by this collection". */
  collectionId?: string;
}

export function NewProjectDialog({ open, onOpenChange, initialCollectionId = "", collectionId }: NewProjectDialogProps) {
  const router = useRouter();
  const [step, setStep] = React.useState<1 | 2>(1);
  const [selectedType, setSelectedType] = React.useState<ProjectType | null>(null);
  const [selectedCollectionId, setSelectedCollectionId] = React.useState<string>(initialCollectionId);
  const [projectName, setProjectName] = React.useState("");

  React.useEffect(() => {
    if (open) {
      setStep(1);
      setSelectedType(null);
      setSelectedCollectionId(initialCollectionId);
      setProjectName("");
    }
  }, [open, initialCollectionId]);

  const { data: collectionsData, isLoading: isLoadingCollections } = useCollections({ limit: 100 });
  const createProject = useCreateProject(collectionId);

  // The backend resolves collections by their public id, NOT the internal row
  // id. Prefer publicId so a created project actually references the selected
  // collection (previously the internal id was sent -> COLLECTION_NOT_FOUND).
  const collectionOptions = (collectionsData?.items ?? []).map((c) => ({
    value: c.publicId ?? c.id,
    label: c.name,
  }));

  const canProceedStep1 = selectedType !== null;
  const canSubmit = projectName.trim().length > 0 && selectedCollectionId.length > 0;

  function handleClose() {
    onOpenChange(false);
    // Reset after close animation
    setTimeout(() => {
      setStep(1);
      setSelectedType(null);
      setSelectedCollectionId("");
      setProjectName("");
    }, 300);
  }

  async function handleCreate() {
    if (!selectedType || !selectedCollectionId || !projectName.trim()) return;
    const project = await createProject.mutateAsync({
      name: projectName.trim(),
      type: selectedType,
      collectionId: selectedCollectionId,
    });
    handleClose();
    router.push(`/dashboard/projects/${project.publicId ?? project.id}`);
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg bg-card border-border/60 font-sans">
        <DialogHeader>
          <DialogTitle className="text-base font-bold">
            {step === 1 ? "Choose a project type" : "Name your project"}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {step === 1
              ? "Select the type of content you want to produce."
              : "Give your project a name and connect a source collection."}
          </DialogDescription>
        </DialogHeader>

        {step === 1 && (
          <div className="grid grid-cols-2 gap-2.5 py-2">
            {PROJECT_TYPES.map(({ type, label, description, icon: Icon, accent }) => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={cn(
                  "flex flex-col gap-2.5 p-4 rounded-xl border text-left transition-all cursor-pointer",
                  selectedType === type
                    ? "border-primary/60 bg-primary/5 ring-1 ring-primary/30"
                    : "border-border/30 bg-secondary/10 hover:border-border/60 hover:bg-secondary/25",
                )}
              >
                <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center border", accent)}>
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{label}</p>
                  <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">{description}</p>
                </div>
              </button>
            ))}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Project name
              </Label>
              <Input
                autoFocus
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder={`My new ${PROJECT_TYPES.find((t) => t.type === selectedType)?.label ?? "project"}...`}
                className="bg-secondary/20 border-border/30 focus-visible:ring-primary/30"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && canSubmit) handleCreate();
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Source collection
              </Label>
              {initialCollectionId ? (
                // Creating from a collection page: the collection is already
                // fixed (its publicId), so no selector is shown.
                <div className="rounded-md border border-border/30 bg-secondary/20 px-3 py-2 text-sm text-foreground">
                  {collectionOptions.find((c) => c.value === selectedCollectionId)?.label ??
                    "This collection"}
                </div>
              ) : isLoadingCollections ? (
                <div className="flex items-center gap-2 text-xs text-muted-foreground py-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Loading collections...
                </div>
              ) : (
                <Combobox
                  options={collectionOptions}
                  value={selectedCollectionId}
                  onSelect={setSelectedCollectionId}
                  placeholder="Select a collection..."
                  emptyText="No collections found."
                />
              )}
            </div>
          </div>
        )}

        <DialogFooter className="gap-2">
          {step === 2 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setStep(1)}
              className="border-border/40 text-xs font-semibold"
              disabled={createProject.isPending}
            >
              Back
            </Button>
          )}
          <Button
            size="sm"
            className="font-semibold text-xs bg-primary text-primary-foreground hover:bg-primary/90"
            disabled={step === 1 ? !canProceedStep1 : !canSubmit || createProject.isPending}
            onClick={() => {
              if (step === 1) {
                setStep(2);
              } else {
                handleCreate();
              }
            }}
          >
            {createProject.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />}
            {step === 1 ? "Continue →" : "Create Project"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
