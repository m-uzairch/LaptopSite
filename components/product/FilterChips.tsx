"use client";

import { X } from "lucide-react";

export type ActiveChip = {
  key: string;
  label: string;
  onRemove: () => void;
};

export type FilterChipsProps = {
  chips: ActiveChip[];
  onClearAll: () => void;
};

/** Removable active filter pills with a "Clear all" action. */
export function FilterChips({ chips, onClearAll }: FilterChipsProps) {
  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={chip.onRemove}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-foreground shadow-soft hover:border-primary cursor-pointer"
        >
          <span>{chip.label}</span>
          <X className="h-3.5 w-3.5 text-muted" />
        </button>
      ))}
      <button
        type="button"
        onClick={onClearAll}
        className="text-xs font-semibold text-primary hover:underline cursor-pointer"
      >
        Clear all
      </button>
    </div>
  );
}

