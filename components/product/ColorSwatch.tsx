"use client";

import { ProductColor } from "@/types";
import { cn } from "@/lib/utils";

export type ColorSwatchProps = {
  colors: ProductColor[];
  selected?: string;
  onSelect?: (colorName: string) => void;
  size?: "sm" | "md";
};

/** Selectable color swatch dots with active ring and accessible labels. */
export function ColorSwatch({
  colors,
  selected,
  onSelect,
  size = "md",
}: ColorSwatchProps) {
  const dim = size === "sm" ? "h-4 w-4" : "h-6 w-6";

  return (
    <div className="flex flex-wrap items-center gap-2">
      {colors.map((c) => {
        const isActive = selected === c.name;
        return (
          <button
            key={c.name}
            type="button"
            title={c.name}
            aria-label={`Select color ${c.name}`}
            aria-pressed={isActive}
            onClick={() => onSelect?.(c.name)}
            className={cn(
              "rounded-full border border-black/15 transition-transform hover:scale-110 cursor-pointer",
              dim,
              isActive && "ring-2 ring-primary ring-offset-2 ring-offset-surface"
            )}
            style={{ backgroundColor: c.hex }}
          />
        );
      })}
    </div>
  );
}

