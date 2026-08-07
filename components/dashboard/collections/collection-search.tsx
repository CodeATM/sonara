"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";

interface CollectionSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function CollectionSearch({
  value,
  onChange,
  placeholder = "Search contents...",
}: CollectionSearchProps) {
  return (
    <div className="relative flex items-center">
      <Search
        className="absolute left-3 h-3.5 w-3.5 text-muted-foreground/50 pointer-events-none"
        aria-hidden="true"
      />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search collection items"
        className="pl-9 pr-8 h-8 text-xs bg-secondary/20 border-border/30 focus:border-border/60 rounded-lg"
      />
      {value && (
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-1 h-6 w-6 rounded-full text-muted-foreground/60 hover:text-foreground p-0"
        >
          <X className="h-3 w-3" />
        </Button>
      )}
    </div>
  );
}
