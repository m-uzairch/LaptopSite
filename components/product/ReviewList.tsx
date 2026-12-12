"use client";

import React, { useState } from "react";
import { CheckCircle2, Star } from "lucide-react";
import { addProductReview } from "@/lib/api";
import { formatShortDate } from "@/lib/format";
import { useToastStore } from "@/store/toast";
import { Review } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { RatingStars } from "./RatingStars";

export type ReviewListProps = {
  productId: string;
  reviews: Review[];
  averageRating: number;
};

/** Rating breakdown bars, customer reviews list, and inline review submission form. */
export function ReviewList({
  productId,
  reviews,
  averageRating,
}: ReviewListProps) {
  const showToast = useToastStore((s) => s.show);
  const [author, setAuthor] = useState("");
  const [city, setCity] = useState("Lahore");
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const counts = [5, 4, 3, 2, 1].map((stars) => {
    const count = reviews.filter((r) => Math.round(r.rating) === stars).length;
    const pct = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
    return { stars, count, pct };
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !title.trim() || !comment.trim()) return;
    setSubmitting(true);
    await addProductReview({
      productId,
      author: author.trim(),
      city: city.trim() || "Pakistan",
      rating,
      title: title.trim(),
      comment: comment.trim(),
    });
    setAuthor("");
    setTitle("");
    setComment("");
    setRating(5);
    setSubmitting(false);
    showToast({
      title: "Review posted!",
      description: "Thank you for sharing your setup feedback.",
      variant: "success",
    });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-4">
        <div className="rounded-card border border-border bg-surface p-5 shadow-soft">
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-bold text-foreground">
              {averageRating.toFixed(1)}
            </span>
            <div>
              <RatingStars rating={averageRating} size="md" />
              <p className="mt-1 text-xs text-muted">
                Based on {reviews.length}{" "}
                {reviews.length === 1 ? "review" : "reviews"}
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-2">
            {counts.map((row) => (
              <div key={row.stars} className="flex items-center gap-2.5 text-xs">
                <span className="w-8 font-semibold text-foreground">
                  {row.stars} ★
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-background">
                  <div
                    className="h-full rounded-full bg-amber-400"
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
                <span className="w-8 text-right text-muted">{row.count}</span>
              </div>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-card border border-border bg-surface p-5 shadow-soft"
        >
          <h3 className="text-sm font-bold text-foreground">Write a Review</h3>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                aria-label={`Rate ${n} stars`}
                className="p-0.5 cursor-pointer"
              >
                <Star
                  className={`h-5 w-5 ${
                    n <= rating
                      ? "fill-amber-400 text-amber-400"
                      : "text-border"
                  }`}
                />
              </button>
            ))}
          </div>
          <Input
            label="Your Name"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="e.g. Ali Raza"
            required
          />
          <Input
            label="City"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g. Karachi"
          />
          <Input
            label="Headline"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Great build quality"
            required
          />
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted">
              Review
            </label>
            <textarea
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="How does it perform with your laptop?"
              className="w-full rounded-2xl border border-border bg-surface p-3 text-sm text-foreground placeholder:text-muted/70 focus:border-primary focus:outline-none"
            />
          </div>
          <Button type="submit" isLoading={submitting} className="w-full">
            Submit Review
          </Button>
        </form>
      </div>

      <div className="space-y-4 lg:col-span-8">
        {reviews.length === 0 ? (
          <div className="rounded-card border border-border bg-surface p-8 text-center text-sm text-muted">
            No reviews yet. Be the first to review this accessory!
          </div>
        ) : (
          reviews.map((rev) => (
            <article
              key={rev.id}
              className="rounded-card border border-border bg-surface p-5 shadow-soft"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <RatingStars rating={rev.rating} />
                  <h4 className="text-sm font-bold text-foreground">
                    {rev.title}
                  </h4>
                </div>
                <span className="text-xs text-muted">
                  {formatShortDate(rev.createdAt)}
                </span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">
                {rev.comment}
              </p>
              <div className="mt-3 flex items-center gap-2 text-xs text-muted">
                <span className="font-semibold text-foreground">
                  {rev.author}
                </span>
                <span>· {rev.city}</span>
                {rev.verified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-pastel-mint/60 px-2 py-0.5 text-[11px] font-semibold text-[#111111]">
                    <CheckCircle2 className="h-3 w-3 text-emerald-700" />
                    Verified Buyer
                  </span>
                )}
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}

