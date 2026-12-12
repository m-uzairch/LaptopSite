"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { getProducts, useLiveSettings } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { isProductPriceVisible } from "@/lib/utils";
import { Product } from "@/types";
import { SafeImage } from "@/components/ui/SafeImage";

export type SearchBarProps = {
  onNavigate?: () => void;
  className?: string;
};

/** Live debounced product search bar with instant suggestion dropdown. */
export function SearchBar({ onNavigate, className = "" }: SearchBarProps) {
  const router = useRouter();
  const settings = useLiveSettings();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) return;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      const list = await getProducts({ filters: { q: trimmed } });
      setResults(list.slice(0, 6));
      setOpen(true);
      setLoading(false);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setOpen(false);
    onNavigate?.();
    router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form onSubmit={handleSubmit} role="search" className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            if (!val.trim()) {
              setResults([]);
              setOpen(false);
            }
          }}
          onFocus={() => query.trim() && setOpen(true)}
          placeholder="Search stands, hubs, keyboards..."
          aria-label="Search products"
          className="h-10 w-full rounded-full border border-border bg-background/80 pl-10 pr-9 text-sm text-foreground placeholder:text-muted focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setResults([]);
              setOpen(false);
            }}
            aria-label="Clear search"
            className="absolute right-2.5 rounded-full p-1 text-muted hover:text-foreground cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </form>

      {open && (
        <div className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-2xl border border-border bg-surface shadow-soft-lg">
          {loading ? (
            <div className="p-4 text-xs text-muted">Searching gear...</div>
          ) : results.length === 0 ? (
            <div className="p-4 text-xs text-muted">
              No matching accessories found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {results.map((item) => {
                const showPrice = isProductPriceVisible(
                  item.showPrice,
                  settings.hideAllPrices
                );
                return (
                  <li key={item.id}>
                    <Link
                      href={`/product/${item.slug}`}
                      onClick={() => {
                        setOpen(false);
                        onNavigate?.();
                      }}
                      className="flex items-center gap-3 p-3 transition-colors hover:bg-background"
                    >
                      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-background">
                        <SafeImage
                          src={item.images[0] || ""}
                          alt={item.name}
                          fill
                          sizes="44px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {item.name}
                        </p>
                        <p className="text-xs font-medium text-primary">
                          {showPrice
                            ? formatPrice(item.price, settings.currencyLabel)
                            : "Price on request"}
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })}
              <li>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="w-full bg-background/60 px-4 py-2.5 text-left text-xs font-semibold text-primary hover:bg-background cursor-pointer"
                >
                  View all results for &ldquo;{query}&rdquo; →
                </button>
              </li>
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
