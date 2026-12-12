"use client";

import { formatPrice } from "@/lib/format";

export type PriceSliderProps = {
  minLimit: number;
  maxLimit: number;
  minValue: number;
  maxValue: number;
  currencyLabel?: string;
  onChange: (min: number, max: number) => void;
};

/** Dual-bound PKR price range control for shop filtering. */
export function PriceSlider({
  minLimit,
  maxLimit,
  minValue,
  maxValue,
  currencyLabel = "Rs",
  onChange,
}: PriceSliderProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-semibold text-foreground">
        <span>{formatPrice(minValue, currencyLabel)}</span>
        <span>{formatPrice(maxValue, currencyLabel)}</span>
      </div>

      <div className="space-y-2">
        <label className="block text-[11px] text-muted">
          Min price
          <input
            type="range"
            min={minLimit}
            max={maxLimit}
            step={250}
            value={minValue}
            onChange={(e) => {
              const next = Math.min(Number(e.target.value), maxValue);
              onChange(next, maxValue);
            }}
            className="mt-1 w-full accent-primary cursor-pointer"
          />
        </label>
        <label className="block text-[11px] text-muted">
          Max price
          <input
            type="range"
            min={minLimit}
            max={maxLimit}
            step={250}
            value={maxValue}
            onChange={(e) => {
              const next = Math.max(Number(e.target.value), minValue);
              onChange(minValue, next);
            }}
            className="mt-1 w-full accent-primary cursor-pointer"
          />
        </label>
      </div>
    </div>
  );
}

