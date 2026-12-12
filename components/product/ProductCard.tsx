"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Eye, Heart, MessageCircle, ShoppingBag } from "lucide-react";
import { useHydrated, useLiveSettings } from "@/lib/api";
import { formatPrice, getDiscountPercent } from "@/lib/format";
import { buildWhatsAppUrl, isProductPriceVisible } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { useToastStore } from "@/store/toast";
import { useWishlistStore } from "@/store/wishlist";
import { Product, ProductBadge } from "@/types";
import { Badge, BadgeTone } from "@/components/ui/Badge";
import { SafeImage } from "@/components/ui/SafeImage";
import { RatingStars } from "./RatingStars";

export type ProductCardProps = {
  product: Product;
  onQuickView?: (product: Product) => void;
  hidePriceOverride?: boolean;
};

const BADGE_TONES: Record<ProductBadge, BadgeTone> = {
  New: "mint",
  Bestseller: "lavender",
  Sale: "peach",
  Limited: "sky",
};

/** Storefront product card with hover image swap, quick view, wishlist toggle, and price-visibility rules. */
export function ProductCard({
  product,
  onQuickView,
  hidePriceOverride,
}: ProductCardProps) {
  const hydrated = useHydrated();
  const settings = useLiveSettings();
  const addItem = useCartStore((s) => s.addItem);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const wishlistIds = useWishlistStore((s) => s.productIds);
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const showToast = useToastStore((s) => s.show);
  const [hovered, setHovered] = useState(false);

  const showPrice =
    hidePriceOverride !== undefined
      ? !hidePriceOverride
      : isProductPriceVisible(product.showPrice, settings.hideAllPrices);

  const isWishlisted = hydrated && wishlistIds.includes(product.id);
  const secondImage = product.images[1] || product.images[0] || "";
  const primaryImage = product.images[0] || "";
  const discountPct = showPrice
    ? getDiscountPercent(product.price, product.compareAtPrice)
    : 0;

  const visibleBadges = (product.badges ?? []).filter(
    (b) => showPrice || b !== "Sale"
  );

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hi ${settings.brandName}, please share the price and availability for "${product.name}" (SKU: ${product.sku}). Link: /product/${product.slug}`
  );

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const defaultColor = product.colors?.[0]?.name;
    const res = addItem(product.id, 1, defaultColor);
    if (!res.ok) {
      showToast({
        title: "Unable to add",
        description: res.reason,
        variant: "error",
      });
      return;
    }
    showToast({
      title: "Added to cart",
      description: product.name,
      variant: "success",
    });
    openDrawer();
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWishlist(product.id);
    showToast({
      title: added ? "Saved to wishlist" : "Removed from wishlist",
      description: product.name,
      variant: "info",
    });
  };

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group relative flex flex-col rounded-card border border-border bg-surface p-3.5 shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:shadow-soft-lg"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-background">
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          <SafeImage
            src={hovered ? secondImage : primaryImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {visibleBadges.map((b) => (
            <Badge key={b} tone={BADGE_TONES[b]}>
              {b}
            </Badge>
          ))}
          {discountPct > 0 && <Badge tone="primary">-{discountPct}%</Badge>}
          {product.stock <= 0 && <Badge tone="danger">Sold Out</Badge>}
        </div>

        <div className="absolute right-2.5 top-2.5 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={handleToggleWishlist}
            aria-label={
              isWishlisted ? "Remove from wishlist" : "Save to wishlist"
            }
            className="flex h-8 w-8 items-center justify-center rounded-full bg-surface/90 text-foreground shadow-soft backdrop-blur-xs transition-transform hover:scale-110 cursor-pointer"
          >
            <Heart
              className={`h-4 w-4 ${
                isWishlisted ? "fill-red-500 text-red-500" : ""
              }`}
            />
          </button>

          {onQuickView && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onQuickView(product);
              }}
              aria-label={`Quick view ${product.name}`}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-surface/90 text-foreground shadow-soft backdrop-blur-xs transition-all hover:scale-110 md:opacity-0 md:group-hover:opacity-100 cursor-pointer"
            >
              <Eye className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-3.5 flex flex-1 flex-col justify-between gap-3">
        <div>
          <Link href={`/product/${product.slug}`}>
            <h3 className="line-clamp-2 text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
              {product.name}
            </h3>
          </Link>
          <p className="mt-1 line-clamp-1 text-xs text-muted">
            {product.shortDescription}
          </p>
          <div className="mt-2 flex items-center justify-between">
            <RatingStars
              rating={product.rating}
              reviewCount={product.reviewCount}
            />
            {product.colors && product.colors.length > 0 && (
              <div className="flex items-center -space-x-1">
                {product.colors.slice(0, 3).map((c) => (
                  <span
                    key={c.name}
                    title={c.name}
                    className="h-3.5 w-3.5 rounded-full border border-surface"
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-3">
          {showPrice ? (
            <div>
              <p className="text-base font-bold text-foreground">
                {formatPrice(product.price, settings.currencyLabel)}
              </p>
              {product.compareAtPrice &&
                product.compareAtPrice > product.price && (
                  <p className="text-xs text-muted line-through">
                    {formatPrice(
                      product.compareAtPrice,
                      settings.currencyLabel
                    )}
                  </p>
                )}
            </div>
          ) : (
            <span className="rounded-full bg-pastel-lavender/60 px-2.5 py-1 text-xs font-semibold text-[#111111]">
              Price on request
            </span>
          )}

          {showPrice ? (
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleAddToCart}
              aria-label={`Add ${product.name} to cart`}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-3.5 text-xs font-semibold text-white transition-all hover:bg-primary-hover active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>{product.stock <= 0 ? "Out" : "Add"}</span>
            </button>
          ) : (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#25D366] px-3 text-xs font-semibold text-white transition-transform hover:scale-105"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Ask Price</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

