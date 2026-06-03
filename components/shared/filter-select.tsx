"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const ALL_FILTER = "all";

export interface FilterOption {
  value: string;
  label: string;
}

interface FilterSelectProps {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  options: FilterOption[];
  /** Label for the "no filter" option (defaults to `All <label>`). */
  allLabel?: string;
}

/** A compact labeled dropdown for list filters, with a leading "All" option. */
export function FilterSelect({
  label,
  value,
  onValueChange,
  options,
  allLabel,
}: FilterSelectProps) {
  return (
    <label className="flex items-center gap-2 text-xs text-muted-foreground">
      <span className="sr-only sm:not-sr-only">{label}</span>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger size="sm" aria-label={label} className="min-w-32">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_FILTER}>{allLabel ?? `All ${label.toLowerCase()}`}</SelectItem>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </label>
  );
}
