import React from "react";
import { cn } from "@/lib/utils";

export type BadgeTone =
  | "default"
  | "primary"
  | "lavender"
  | "mint"
  | "peach"
  | "sky"
  | "danger"
  | "success"
  | "warning";

export type BadgeProps = {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
};

const TONE_CLASSES: Record<BadgeTone, string> = {
  default: "bg-black/5 text-foreground dark:bg-white/10",
  primary: "bg-primary text-white",
  lavender: "bg-pastel-lavender text-[#111111]",
  mint: "bg-pastel-mint text-[#111111]",
  peach: "bg-pastel-peach text-[#111111]",
  sky: "bg-pastel-sky text-[#111111]",
  danger: "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300",
  success:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
  warning:
    "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
};

/** Pill badge used for product tags, statuses, and counters. */
export function Badge({ children, tone = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-tight",
        TONE_CLASSES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

