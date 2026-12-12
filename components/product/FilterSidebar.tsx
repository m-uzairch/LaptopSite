"use client";

import { Category, ShopFilterParams } from "@/types";
import { PriceSlider } from "./PriceSlider";

export type FilterSidebarProps = {
  categories: Category[];
  availableColors: string[];
  availableCompatibilities: string[];
  filters: ShopFilterParams;
  maxPriceLimit: number;
  currencyLabel: string;
  hidePriceFilter?: boolean;
  hideCategoryFilter?: boolean;
  onChange: (patch: Partial<ShopFilterParams>) => void;
  onReset: () => void;
};

/** Faceted product filter sidebar for category, price, color, compatibility, rating, and stock. */
export function FilterSidebar({
  categories,
  availableColors,
  availableCompatibilities,
  filters,
  maxPriceLimit,
  currencyLabel,
  hidePriceFilter = false,
  hideCategoryFilter = false,
  onChange,
  onReset,
}: FilterSidebarProps) {
  return (
    <aside className="space-y-6 rounded-card border border-border bg-surface p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">
          Filters
        </h2>
        <button
          type="button"
          onClick={onReset}
          className="text-xs font-semibold text-primary hover:underline cursor-pointer"
        >
          Reset
        </button>
      </div>

      {!hideCategoryFilter && (
        <div className="space-y-2.5 border-t border-border pt-4">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">
            Category
          </p>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => onChange({ category: undefined })}
              className={`block w-full rounded-xl px-2.5 py-1.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                !filters.category || filters.category === "all"
                  ? "bg-primary/10 font-semibold text-primary"
                  : "text-foreground hover:bg-background"
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onChange({ category: cat.slug })}
                className={`block w-full rounded-xl px-2.5 py-1.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                  filters.category === cat.slug
                    ? "bg-primary/10 font-semibold text-primary"
                    : "text-foreground hover:bg-background"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {!hidePriceFilter && (
        <div className="space-y-2.5 border-t border-border pt-4">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">
            Price Range
          </p>
          <PriceSlider
            minLimit={0}
            maxLimit={maxPriceLimit}
            minValue={filters.minPrice ?? 0}
            maxValue={filters.maxPrice ?? maxPriceLimit}
            currencyLabel={currencyLabel}
            onChange={(minPrice, maxPrice) =>
              onChange({
                minPrice: minPrice > 0 ? minPrice : undefined,
                maxPrice: maxPrice < maxPriceLimit ? maxPrice : undefined,
              })
            }
          />
        </div>
      )}

      <div className="space-y-2.5 border-t border-border pt-4">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">
          Compatibility
        </p>
        <div className="flex flex-wrap gap-1.5">
          {availableCompatibilities.map((comp) => {
            const active = filters.compatibility === comp;
            return (
              <button
                key={comp}
                type="button"
                onClick={() =>
                  onChange({ compatibility: active ? undefined : comp })
                }
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-primary text-white"
                    : "border border-border bg-background text-foreground hover:border-primary"
                }`}
              >
                {comp}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5 border-t border-border pt-4">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">
          Color
        </p>
        <div className="flex flex-wrap gap-1.5">
          {availableColors.slice(0, 10).map((color) => {
            const active = filters.color === color;
            return (
              <button
                key={color}
                type="button"
                onClick={() => onChange({ color: active ? undefined : color })}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-primary text-white"
                    : "border border-border bg-background text-foreground hover:border-primary"
                }`}
              >
                {color}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5 border-t border-border pt-4">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">
          Minimum Rating
        </p>
        <div className="flex gap-2">
          {[4.5, 4].map((r) => {
            const active = filters.minRating === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() =>
                  onChange({ minRating: active ? undefined : r })
                }
                className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                  active
                    ? "bg-primary text-white"
                    : "border border-border bg-background text-foreground"
                }`}
              >
                {r}+ ★
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-border pt-4">
        <label className="flex items-center justify-between text-xs font-semibold text-foreground cursor-pointer">
          <span>In-stock only</span>
          <input
            type="checkbox"
            checked={Boolean(filters.inStock)}
            onChange={(e) =>
              onChange({ inStock: e.target.checked ? true : undefined })
            }
            className="h-4 w-4 accent-primary"
          />
        </label>
      </div>
    </aside>
  );
}

