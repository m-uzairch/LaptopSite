"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export type QuantityStepperProps = {
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
  size?: "sm" | "md";
};

/** Accessible increment/decrement quantity stepper. */
export function QuantityStepper({
  value,
  min = 1,
  max = 99,
  onChange,
  size = "md",
}: QuantityStepperProps) {
  const isSmall = size === "sm";

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border border-border bg-surface",
        isSmall ? "h-8 px-1" : "h-10 px-1.5"
      )}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Decrease quantity"
        className={cn(
          "flex items-center justify-center rounded-full text-foreground transition-colors hover:bg-background disabled:opacity-40 cursor-pointer",
          isSmall ? "h-6 w-6" : "h-7 w-7"
        )}
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span
        aria-live="polite"
        className={cn(
          "min-w-7 text-center font-semibold text-foreground",
          isSmall ? "text-xs" : "text-sm"
        )}
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Increase quantity"
        className={cn(
          "flex items-center justify-center rounded-full text-foreground transition-colors hover:bg-background disabled:opacity-40 cursor-pointer",
          isSmall ? "h-6 w-6" : "h-7 w-7"
        )}
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

