"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { 
  Compass, 
  CheckCircle2, 
  RotateCw, 
  Radio, 
  Archive 
} from "lucide-react";
import { CollectionItem } from "@/lib/mock-dashboard-data";

interface CollectionStatusProps {
  status: CollectionItem["status"];
  className?: string;
}

export function CollectionStatus({ status, className }: CollectionStatusProps) {
  const getStatusConfig = (val: typeof status) => {
    switch (val) {
      case "planning":
        return {
          label: "Planning",
          icon: Compass,
          classes: "bg-secondary text-muted-foreground border-border/40",
        };
      case "ready":
        return {
          label: "Ready",
          icon: CheckCircle2,
          classes: "bg-success/10 text-success border-success/20",
        };
      case "generating":
        return {
          label: "Generating",
          icon: RotateCw,
          classes: "bg-primary/10 text-primary border-primary/20 animate-pulse [&_svg]:animate-spin",
        };
      case "published":
        return {
          label: "Published",
          icon: Radio,
          classes: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
        };
      case "archived":
        return {
          label: "Archived",
          icon: Archive,
          classes: "bg-muted text-muted-foreground/60 border-border/20",
        };
      default:
        return {
          label: val,
          icon: Compass,
          classes: "bg-secondary text-muted-foreground",
        };
    }
  };

  const config = getStatusConfig(status);
  const Icon = config.icon;

  return (
    <Badge 
      variant="outline" 
      className={cn(
        "text-[10px] font-bold px-2 py-0.5 tracking-wider uppercase flex items-center gap-1 border rounded-md shrink-0 select-none", 
        config.classes, 
        className
      )}
    >
      <Icon className="h-3 w-3 shrink-0" />
      {config.label}
    </Badge>
  );
}
