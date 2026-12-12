import { Star } from "lucide-react";

export type RatingStarsProps = {
  rating: number;
  reviewCount?: number;
  size?: "sm" | "md";
};

/** Displays 5-star visual rating with optional review count. */
export function RatingStars({
  rating,
  reviewCount,
  size = "sm",
}: RatingStarsProps) {
  const starClass = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";
  const rounded = Math.round(rating);

  return (
    <div className="inline-flex items-center gap-1.5">
      <div
        className="flex items-center gap-0.5"
        aria-label={`Rated ${rating} out of 5`}
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            className={`${starClass} ${
              n <= rounded
                ? "fill-amber-400 text-amber-400"
                : "fill-transparent text-border"
            }`}
          />
        ))}
      </div>
      <span className="text-xs font-medium text-muted">
        {rating.toFixed(1)}
        {typeof reviewCount === "number" ? ` (${reviewCount})` : ""}
      </span>
    </div>
  );
}

