"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useLiveCategories } from "@/lib/api";
import { SafeImage } from "@/components/ui/SafeImage";

const PASTEL_ROTATION = [
  "bg-pastel-lavender/40",
  "bg-pastel-mint/40",
  "bg-pastel-peach/40",
  "bg-pastel-sky/40",
];

/** 8-card responsive category grid with hover lift and image zoom. */
export function CategoryGrid() {
  const categories = useLiveCategories(false);

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Shop by Category
          </h2>
          <p className="mt-1 text-sm text-muted">
            Everything your laptop needs—from risers to 100W GaN power.
          </p>
        </div>
        <Link
          href="/shop"
          className="text-sm font-semibold text-primary hover:underline"
        >
          View all products →
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((cat, idx) => (
          <Link
            key={cat.id}
            href={`/category/${cat.slug}`}
            className="group relative flex flex-col overflow-hidden rounded-card border border-border bg-surface p-3.5 shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:shadow-soft-lg"
          >
            <div
              className={`relative aspect-[16/10] overflow-hidden rounded-2xl ${
                PASTEL_ROTATION[idx % PASTEL_ROTATION.length]
              }`}
            >
              <SafeImage
                src={cat.coverImage}
                alt={cat.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="mt-3.5 flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-foreground group-hover:text-primary">
                  {cat.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-muted">
                  {cat.description}
                </p>
              </div>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-background text-foreground transition-colors group-hover:bg-primary group-hover:text-white">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

