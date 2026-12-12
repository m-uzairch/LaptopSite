"use client";

import { Suspense } from "react";
import { notFound, useParams } from "next/navigation";
import { useHydrated, useLiveCategories } from "@/lib/api";
import { ShopCatalog } from "@/components/shop/ShopCatalog";
import { SafeImage } from "@/components/ui/SafeImage";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";

export default function CategoryPage() {
  const params = useParams<{ slug: string }>();
  const hydrated = useHydrated();
  const categories = useLiveCategories(false);

  const category = categories.find((c) => c.slug === params.slug);

  if (hydrated && !category) {
    notFound();
  }

  return (
    <div>
      {category && (
        <div className="border-b border-border bg-surface">
          <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="space-y-2 lg:col-span-8">
              <span className="inline-block rounded-full bg-pastel-mint px-3 py-1 text-xs font-semibold text-[#111111]">
                Category Collection
              </span>
              <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {category.name}
              </h1>
              <p className="max-w-2xl text-sm text-muted">
                {category.description}
              </p>
            </div>
            <div className="relative hidden aspect-[16/9] overflow-hidden rounded-card border border-border lg:col-span-4 lg:block">
              <SafeImage
                src={category.coverImage}
                alt={category.name}
                fill
                sizes="360px"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      )}

      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))}
            </div>
          </div>
        }
      >
        <ShopCatalog
          fixedCategorySlug={params.slug}
          pageTitle={category?.name ?? "Category"}
          pageSubtitle={category?.description ?? ""}
        />
      </Suspense>
    </div>
  );
}

