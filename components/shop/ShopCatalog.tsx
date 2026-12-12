"use client";

import React, { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, Search, X } from "lucide-react";
import {
  getProducts,
  useLiveCategories,
  useLiveProducts,
  useLiveSettings,
} from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { Product, ShopFilterParams } from "@/types";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ProductGrid } from "@/components/product/ProductGrid";
import { FilterSidebar } from "@/components/product/FilterSidebar";
import { ActiveChip, FilterChips } from "@/components/product/FilterChips";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";

export type ShopCatalogProps = {
  fixedCategorySlug?: string;
  pageTitle?: string;
  pageSubtitle?: string;
};

const COMPAT_OPTIONS = ["MacBook", "Windows", "Gaming", "13", "15.6", "17"];
const PAGE_SIZE = 12;

/** Interactive catalog view with URL-synced filters, sorting, search, and pagination. */
export function ShopCatalog({
  fixedCategorySlug,
  pageTitle = "Shop All Accessories",
  pageSubtitle = "Precision-built laptop stands, hubs, keyboards, chargers, and desk gear.",
}: ShopCatalogProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const allVisibleProducts = useLiveProducts(false);
  const categories = useLiveCategories(false);
  const settings = useLiveSettings();

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loadedKey, setLoadedKey] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const maxPriceLimit = useMemo(() => {
    const prices = allVisibleProducts.map((p) => p.price);
    return prices.length > 0 ? Math.max(20000, ...prices) : 20000;
  }, [allVisibleProducts]);

  const availableColors = useMemo(() => {
    const set = new Set<string>();
    allVisibleProducts.forEach((p) =>
      p.colors?.forEach((c) => set.add(c.name))
    );
    return Array.from(set);
  }, [allVisibleProducts]);

  const filters: ShopFilterParams = useMemo(() => {
    const minP = searchParams.get("minPrice");
    const maxP = searchParams.get("maxPrice");
    const minR = searchParams.get("minRating");
    return {
      q: searchParams.get("q") || undefined,
      category: fixedCategorySlug || searchParams.get("category") || undefined,
      minPrice: minP ? Number(minP) : undefined,
      maxPrice: maxP ? Number(maxP) : undefined,
      color: searchParams.get("color") || undefined,
      compatibility: searchParams.get("compatibility") || undefined,
      minRating: minR ? Number(minR) : undefined,
      inStock: searchParams.get("inStock") === "1" ? true : undefined,
      sort:
        (searchParams.get("sort") as ShopFilterParams["sort"]) || "featured",
    };
  }, [searchParams, fixedCategorySlug]);

  const [searchInputOverride, setSearchInputOverride] = useState<string | null>(
    null
  );
  const searchInput = searchInputOverride ?? filters.q ?? "";
  const setSearchInput = (val: string | null) => setSearchInputOverride(val);

  const filterKey = useMemo(
    () =>
      JSON.stringify({
        filters,
        products: allVisibleProducts.map((p) => `${p.id}:${p.price}:${p.showPrice}:${p.stock}`),
        hideAll: settings.hideAllPrices,
      }),
    [filters, allVisibleProducts, settings.hideAllPrices]
  );
  const loading = loadedKey !== filterKey;

  const updateUrlFilters = (patch: Partial<ShopFilterParams>) => {
    const next = { ...filters, ...patch };
    const params = new URLSearchParams();
    if (next.q) params.set("q", next.q);
    if (!fixedCategorySlug && next.category)
      params.set("category", next.category);
    if (typeof next.minPrice === "number")
      params.set("minPrice", String(next.minPrice));
    if (typeof next.maxPrice === "number")
      params.set("maxPrice", String(next.maxPrice));
    if (next.color) params.set("color", next.color);
    if (next.compatibility) params.set("compatibility", next.compatibility);
    if (typeof next.minRating === "number")
      params.set("minRating", String(next.minRating));
    if (next.inStock) params.set("inStock", "1");
    if (next.sort && next.sort !== "featured") params.set("sort", next.sort);

    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const resetFilters = () => {
    setSearchInput(null);
    router.replace(pathname, { scroll: false });
  };

  useEffect(() => {
    let active = true;
    getProducts({ includeHidden: false, filters }).then((res) => {
      if (active) {
        setFilteredProducts(res);
        setLoadedKey(filterKey);
      }
    });
    return () => {
      active = false;
    };
  }, [filters, filterKey]);

  const chips: ActiveChip[] = [];
  if (filters.q) {
    chips.push({
      key: "q",
      label: `Search: "${filters.q}"`,
      onRemove: () => updateUrlFilters({ q: undefined }),
    });
  }
  if (!fixedCategorySlug && filters.category) {
    const catName =
      categories.find((c) => c.slug === filters.category)?.name ??
      filters.category;
    chips.push({
      key: "category",
      label: catName,
      onRemove: () => updateUrlFilters({ category: undefined }),
    });
  }
  if (typeof filters.minPrice === "number" || typeof filters.maxPrice === "number") {
    chips.push({
      key: "price",
      label: `${formatPrice(filters.minPrice ?? 0, settings.currencyLabel)} – ${formatPrice(filters.maxPrice ?? maxPriceLimit, settings.currencyLabel)}`,
      onRemove: () => updateUrlFilters({ minPrice: undefined, maxPrice: undefined }),
    });
  }
  if (filters.compatibility) {
    chips.push({
      key: "compatibility",
      label: `Device: ${filters.compatibility}`,
      onRemove: () => updateUrlFilters({ compatibility: undefined }),
    });
  }
  if (filters.color) {
    chips.push({
      key: "color",
      label: `Color: ${filters.color}`,
      onRemove: () => updateUrlFilters({ color: undefined }),
    });
  }
  if (filters.minRating) {
    chips.push({
      key: "rating",
      label: `${filters.minRating}+ ★`,
      onRemove: () => updateUrlFilters({ minRating: undefined }),
    });
  }
  if (filters.inStock) {
    chips.push({
      key: "inStock",
      label: "In stock only",
      onRemove: () => updateUrlFilters({ inStock: undefined }),
    });
  }

  const displayed = filteredProducts.slice(0, visibleCount);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={
          fixedCategorySlug
            ? [{ label: "Shop", href: "/shop" }, { label: pageTitle }]
            : [{ label: "Shop" }]
        }
      />

      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-border pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {pageTitle}
          </h1>
          <p className="mt-1.5 text-sm text-muted">{pageSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const trimmed = searchInput.trim();
              setSearchInput(null);
              updateUrlFilters({ q: trimmed || undefined });
            }}
            className="relative"
          >
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                if (!e.target.value.trim()) {
                  setSearchInput(null);
                  updateUrlFilters({ q: undefined });
                }
              }}
              placeholder="Filter results..."
              className="h-10 w-48 rounded-full border border-border bg-surface pl-9 pr-3 text-xs text-foreground placeholder:text-muted focus:border-primary focus:outline-none sm:w-56"
            />
          </form>

          <select
            aria-label="Sort products"
            value={filters.sort || "featured"}
            onChange={(e) =>
              updateUrlFilters({
                sort: e.target.value as ShopFilterParams["sort"],
              })
            }
            className="h-10 rounded-full border border-border bg-surface px-4 text-xs font-semibold text-foreground focus:border-primary focus:outline-none cursor-pointer"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="newest">Newest</option>
            <option value="rating">Top Rated</option>
          </select>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="hidden lg:col-span-3 lg:block">
          <FilterSidebar
            categories={categories}
            availableColors={availableColors}
            availableCompatibilities={COMPAT_OPTIONS}
            filters={filters}
            maxPriceLimit={maxPriceLimit}
            currencyLabel={settings.currencyLabel}
            hidePriceFilter={settings.hideAllPrices}
            hideCategoryFilter={Boolean(fixedCategorySlug)}
            onChange={updateUrlFilters}
            onReset={resetFilters}
          />
        </div>

        {mobileFiltersOpen && (
          <div className="lg:hidden">
            <div className="mb-2 flex justify-end">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-muted"
              >
                <X className="h-4 w-4" /> Close filters
              </button>
            </div>
            <FilterSidebar
              categories={categories}
              availableColors={availableColors}
              availableCompatibilities={COMPAT_OPTIONS}
              filters={filters}
              maxPriceLimit={maxPriceLimit}
              currencyLabel={settings.currencyLabel}
              hidePriceFilter={settings.hideAllPrices}
              hideCategoryFilter={Boolean(fixedCategorySlug)}
              onChange={updateUrlFilters}
              onReset={resetFilters}
            />
          </div>
        )}

        <div className="space-y-5 lg:col-span-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-medium text-muted">
              Showing{" "}
              <strong className="text-foreground">
                {filteredProducts.length}
              </strong>{" "}
              {filteredProducts.length === 1 ? "product" : "products"}
            </p>
            <FilterChips chips={chips} onClearAll={resetFilters} />
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <EmptyState
              title="No matching gear found"
              description="Try adjusting your filters or clearing your search query."
              actionLabel="Reset Filters"
              onAction={resetFilters}
            />
          ) : (
            <>
              <ProductGrid products={displayed} columns={3} />
              {visibleCount < filteredProducts.length && (
                <div className="pt-6 text-center">
                  <Button
                    variant="outline"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  >
                    Load More ({filteredProducts.length - visibleCount}{" "}
                    remaining)
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
