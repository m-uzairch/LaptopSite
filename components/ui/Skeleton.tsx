import { cn } from "@/lib/utils";

export type SkeletonProps = {
  className?: string;
};

/** Pulse placeholder block for loading states. */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-2xl bg-black/8 dark:bg-white/10",
        className
      )}
    />
  );
}

/** Pre-composed card skeleton matching ProductCard dimensions. */
export function ProductCardSkeleton() {
  return (
    <div className="rounded-card border border-border bg-surface p-3.5 shadow-soft">
      <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
      <div className="mt-4 space-y-2.5">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-4 w-1/2" />
        <div className="flex items-center justify-between pt-2">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-9 w-24 rounded-full" />
        </div>
      </div>
    </div>
  );
}

