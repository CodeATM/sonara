"use client";

import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export interface ComboboxOption {
  value: string;
  label: string;
}

export interface ComboboxProps {
  options: ComboboxOption[];
  value?: string;
  onSelect?: (value: string) => void;
  placeholder?: string;
  emptyText?: string;
  className?: string;
}

export function Combobox({
  options = [],
  value,
  onSelect,
  placeholder = "Select item...",
  emptyText = "No results found.",
  className,
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");

  const filteredOptions = query === ""
    ? options
    : options.filter((opt) =>
        opt.label.toLowerCase().includes(query.toLowerCase()),
      );

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div className={cn("relative inline-block w-full text-left", className)}>
      <Button
        variant="outline"
        role="combobox"
        aria-expanded={open}
        className="w-full justify-between font-normal"
        onClick={() => setOpen(!open)}
      >
        {selectedOption ? selectedOption.label : placeholder}
        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
      </Button>

      {open && (
        <div className="absolute left-0 mt-1 z-50 w-full rounded-md border bg-popover text-popover-foreground shadow-md outline-none animate-in fade-in-80">
          <div className="p-2">
            <input
              type="text"
              className="w-full rounded-sm border border-input bg-transparent px-2 py-1 text-sm outline-none placeholder:text-muted-foreground focus:ring-1 focus:ring-ring"
              placeholder="Search..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
          </div>
          <ul className="max-h-60 overflow-auto py-1 text-sm">
            {filteredOptions.length === 0 ? (
              <li className="px-3 py-2 text-muted-foreground">{emptyText}</li>
            ) : (
              filteredOptions.map((option) => (
                <li
                  key={option.value}
                  className={cn(
                    "flex cursor-pointer items-center justify-between px-3 py-1.5 hover:bg-accent hover:text-accent-foreground",
                    value === option.value && "font-medium bg-accent/50",
                  )}
                  onClick={() => {
                    onSelect?.(option.value);
                    setOpen(false);
                    setQuery("");
                  }}
                >
                  <span>{option.label}</span>
                  {value === option.value && (
                    <Check className="h-4 w-4 text-primary" />
                  )}
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
