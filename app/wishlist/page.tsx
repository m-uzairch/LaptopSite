"use client";

import { useState } from "react";
import { Heart, Trash2 } from "lucide-react";
import { useHydrated, useLiveProducts } from "@/lib/api";
import { useWishlistStore } from "@/store/wishlist";
import { useToastStore } from "@/store/toast";
import { Product } from "@/types";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ProductCard } from "@/components/product/ProductCard";
import { QuickViewModal } from "@/components/product/QuickViewModal";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export default function WishlistPage() {
  const hydrated = useHydrated();
  const wishlistIds = useWishlistStore((s) => s.productIds);
  const clearWishlist = useWishlistStore((s) => s.clear);
  const products = useLiveProducts(false);
  const showToast = useToastStore((s) => s.show);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null
  );

  const savedProducts = hydrated
    ? products.filter((p) => wishlistIds.includes(p.id))
    : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Wishlist" }]} />

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Saved Wishlist
          </h1>
          <p className="mt-1 text-sm text-muted">
            {savedProducts.length}{" "}
            {savedProducts.length === 1 ? "item" : "items"} saved for your
            setup.
          </p>
        </div>

        {savedProducts.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              clearWishlist();
              showToast({ title: "Wishlist cleared", variant: "info" });
            }}
          >
            <Trash2 className="h-4 w-4" />
            Clear All
          </Button>
        )}
      </div>

      {!hydrated ? (
        <div className="rounded-card border border-border bg-surface p-8 text-sm text-muted">
          Loading saved items...
        </div>
      ) : savedProducts.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-7 w-7" />}
          title="No saved items yet"
          description="Tap the heart icon on any product to save it here for later."
          actionLabel="Discover Accessories"
          actionHref="/shop"
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {savedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={(p) => setQuickViewProduct(p)}
            />
          ))}
        </div>
      )}

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}

