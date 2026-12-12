import React from "react";
import { cn } from "@/lib/utils";

export type StatCardProps = {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: React.ReactNode;
  toneClass?: string;
};

/** Compact KPI metric card for the admin dashboard. */
export function StatCard({
  label,
  value,
  sublabel,
  icon,
  toneClass = "bg-pastel-lavender/50 text-primary",
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            {label}
          </p>
          <p className="mt-1.5 text-2xl font-bold text-foreground">{value}</p>
          {sublabel && (
            <p className="mt-0.5 text-xs text-muted">{sublabel}</p>
          )}
        </div>
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
            toneClass
          )}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

