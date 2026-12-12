"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { notFound, useParams, useRouter } from "next/navigation";
import {
  Check,
  Heart,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Zap,
} from "lucide-react";
import {
  useHydrated,
  useLiveCategories,
  useLiveProducts,
  useLiveReviews,
  useLiveSettings,
} from "@/lib/api";
import { formatPrice, getDiscountPercent } from "@/lib/format";
import { buildWhatsAppUrl, isProductPriceVisible } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { useRecentlyViewedStore } from "@/store/recentlyViewed";
import { useToastStore } from "@/store/toast";
import { useWishlistStore } from "@/store/wishlist";
import { Product } from "@/types";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Carousel } from "@/components/ui/Carousel";
import { SafeImage } from "@/components/ui/SafeImage";
import { ColorSwatch } from "@/components/product/ColorSwatch";
import { ImageGallery } from "@/components/product/ImageGallery";
import { ProductCard } from "@/components/product/ProductCard";
import { QuantityStepper } from "@/components/product/QuantityStepper";
import { QuickViewModal } from "@/components/product/QuickViewModal";
import { RatingStars } from "@/components/product/RatingStars";
import { ReviewList } from "@/components/product/ReviewList";

type DetailTab = "description" | "specs" | "compatibility" | "reviews";

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const hydrated = useHydrated();

  const allVisibleProducts = useLiveProducts(false);
  const categories = useLiveCategories(true);
  const settings = useLiveSettings();

  const product = allVisibleProducts.find((p) => p.slug === params.slug);

  const reviews = useLiveReviews(product?.id);
  const addItem = useCartStore((s) => s.addItem);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const wishlistIds = useWishlistStore((s) => s.productIds);
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const recentIds = useRecentlyViewedStore((s) => s.productIds);
  const pushRecent = useRecentlyViewedStore((s) => s.push);
  const showToast = useToastStore((s) => s.show);

  const [selectedColorOverride, setSelectedColorOverride] = useState<
    string | undefined
  >();
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<DetailTab>("description");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null
  );

  const selectedColor =
    selectedColorOverride ?? product?.colors?.[0]?.name;
  const setSelectedColor = (color: string) => setSelectedColorOverride(color);

  const productId = product?.id;
  useEffect(() => {
    if (productId) {
      pushRecent(productId);
    }
  }, [productId, pushRecent]);

  if (hydrated && !product) {
    notFound();
  }

  const category = categories.find((c) => c.slug === product?.category);
  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return allVisibleProducts
      .filter((p) => p.id !== product.id && p.category === product.category)
      .concat(
        allVisibleProducts.filter(
          (p) => p.id !== product.id && p.category !== product.category
        )
      )
      .slice(0, 6);
  }, [allVisibleProducts, product]);

  const bundleCompanion = useMemo(() => {
    if (!product) return null;
    return (
      allVisibleProducts.find(
        (p) =>
          p.id !== product.id &&
          p.category !== product.category &&
          isProductPriceVisible(p.showPrice, settings.hideAllPrices) &&
          p.stock > 0
      ) ?? null
    );
  }, [allVisibleProducts, product, settings.hideAllPrices]);

  const recentlyViewedProducts = useMemo(() => {
    if (!hydrated || !product) return [];
    return recentIds
      .filter((id) => id !== product.id)
      .map((id) => allVisibleProducts.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p))
      .slice(0, 4);
  }, [hydrated, recentIds, allVisibleProducts, product]);

  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-muted">
        Loading product...
      </div>
    );
  }

  const showPrice = isProductPriceVisible(
    product.showPrice,
    settings.hideAllPrices
  );
  const discountPct = showPrice
    ? getDiscountPercent(product.price, product.compareAtPrice)
    : 0;
  const isWishlisted = hydrated && wishlistIds.includes(product.id);
  const lowStock = product.stock > 0 && product.stock <= 5;

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Assalam-o-Alaikum ${settings.brandName}! Please share the latest price and details for "${product.name}" (SKU: ${product.sku}). Link: /product/${product.slug}`
  );

  const handleAddToCart = () => {
    const res = addItem(product.id, quantity, selectedColor);
    if (!res.ok) {
      showToast({
        title: "Cannot add to cart",
        description: res.reason,
        variant: "error",
      });
      return;
    }
    showToast({
      title: "Added to cart",
      description: `${quantity} × ${product.name}`,
      variant: "success",
    });
    openDrawer();
  };

  const handleBuyNow = () => {
    const res = addItem(product.id, quantity, selectedColor);
    if (!res.ok) {
      showToast({
        title: "Cannot proceed",
        description: res.reason,
        variant: "error",
      });
      return;
    }
    router.push("/checkout");
  };

  const handleAddBundle = () => {
    if (!bundleCompanion) return;
    const r1 = addItem(product.id, 1, selectedColor);
    const r2 = addItem(
      bundleCompanion.id,
      1,
      bundleCompanion.colors?.[0]?.name
    );
    if (!r1.ok || !r2.ok) {
      showToast({
        title: "Bundle unavailable",
        description: r1.reason || r2.reason,
        variant: "error",
      });
      return;
    }
    showToast({
      title: "Bundle added to cart!",
      description: `${product.name} + ${bundleCompanion.name}`,
      variant: "success",
    });
    openDrawer();
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images,
    description: product.shortDescription,
    sku: product.sku,
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: Math.max(1, product.reviewCount),
    },
    ...(showPrice
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "PKR",
            price: product.price,
            availability:
              product.stock > 0
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
          },
        }
      : {}),
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 lg:px-8 lg:pb-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Breadcrumbs
        items={[
          { label: "Shop", href: "/shop" },
          ...(category
            ? [{ label: category.name, href: `/category/${category.slug}` }]
            : []),
          { label: product.name },
        ]}
      />

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ImageGallery images={product.images} alt={product.name} />
        </div>

        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {(product.badges ?? [])
                .filter((b) => showPrice || b !== "Sale")
                .map((b) => (
                  <Badge key={b} tone="lavender">
                    {b}
                  </Badge>
                ))}
              {discountPct > 0 && <Badge tone="peach">Save {discountPct}%</Badge>}
              <span className="text-xs font-medium text-muted">
                SKU: {product.sku}
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {product.name}
            </h1>

            <RatingStars
              rating={product.rating}
              reviewCount={reviews.length || product.reviewCount}
              size="md"
            />
          </div>

          <div className="rounded-2xl border border-border bg-surface p-4 shadow-soft">
            {showPrice ? (
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-3xl font-bold text-primary">
                  {formatPrice(product.price, settings.currencyLabel)}
                </span>
                {product.compareAtPrice &&
                  product.compareAtPrice > product.price && (
                    <span className="text-base text-muted line-through">
                      {formatPrice(
                        product.compareAtPrice,
                        settings.currencyLabel
                      )}
                    </span>
                  )}
                <span className="ml-auto text-xs font-semibold text-emerald-600">
                  {product.stock > 0
                    ? lowStock
                      ? `Only ${product.stock} left in stock`
                      : `In stock (${product.stock} ready to ship)`
                    : "Currently out of stock"}
                </span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-pastel-lavender px-3.5 py-1 text-sm font-bold text-[#111111]">
                  Price on request
                </span>
                <span className="text-xs text-muted">
                  Message us on WhatsApp for today&apos;s quote
                </span>
              </div>
            )}
          </div>

          <p className="text-sm leading-relaxed text-muted">
            {product.shortDescription}
          </p>

          {product.colors && product.colors.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                Color:{" "}
                <span className="text-foreground">{selectedColor}</span>
              </p>
              <ColorSwatch
                colors={product.colors}
                selected={selectedColor}
                onSelect={setSelectedColor}
              />
            </div>
          )}

          {showPrice ? (
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <QuantityStepper
                value={quantity}
                max={Math.max(1, product.stock)}
                onChange={setQuantity}
              />
              <Button
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className="flex-1 min-w-[160px]"
              >
                <ShoppingBag className="h-4 w-4" />
                {product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
              </Button>
              <Button
                variant="secondary"
                onClick={handleBuyNow}
                disabled={product.stock <= 0}
              >
                <Zap className="h-4 w-4" />
                Buy Now
              </Button>
              <button
                type="button"
                onClick={() => {
                  const saved = toggleWishlist(product.id);
                  showToast({
                    title: saved
                      ? "Saved to wishlist"
                      : "Removed from wishlist",
                    variant: "info",
                  });
                }}
                aria-label="Toggle wishlist"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-foreground hover:bg-background cursor-pointer"
              >
                <Heart
                  className={`h-5 w-5 ${
                    isWishlisted ? "fill-red-500 text-red-500" : ""
                  }`}
                />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 text-sm font-semibold text-white shadow-soft hover:brightness-95"
              >
                <MessageCircle className="h-5 w-5" />
                Ask price on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => {
                  const saved = toggleWishlist(product.id);
                  showToast({
                    title: saved
                      ? "Saved to wishlist"
                      : "Removed from wishlist",
                    variant: "info",
                  });
                }}
                aria-label="Toggle wishlist"
                className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-surface text-foreground hover:bg-background cursor-pointer"
              >
                <Heart
                  className={`h-5 w-5 ${
                    isWishlisted ? "fill-red-500 text-red-500" : ""
                  }`}
                />
              </button>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3 rounded-2xl border border-border bg-background/70 p-3.5 text-center text-xs">
            <div className="space-y-1">
              <Truck className="mx-auto h-4 w-4 text-primary" />
              <p className="font-semibold text-foreground">COD Nationwide</p>
            </div>
            <div className="space-y-1">
              <ShieldCheck className="mx-auto h-4 w-4 text-primary" />
              <p className="font-semibold text-foreground">1-Yr Warranty</p>
            </div>
            <div className="space-y-1">
              <PackageCheck className="mx-auto h-4 w-4 text-primary" />
              <p className="font-semibold text-foreground">7-Day Returns</p>
            </div>
          </div>

          {showPrice && bundleCompanion && product.stock > 0 && (
            <div className="rounded-card border border-border bg-pastel-sky/25 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-foreground">
                Frequently Bought Together
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="relative h-12 w-12 overflow-hidden rounded-xl border border-border bg-surface">
                    <SafeImage
                      src={product.images[0] || ""}
                      alt={product.name}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <span className="text-sm font-bold text-muted">+</span>
                  <Link
                    href={`/product/${bundleCompanion.slug}`}
                    className="flex items-center gap-2.5"
                  >
                    <div className="relative h-12 w-12 overflow-hidden rounded-xl border border-border bg-surface">
                      <SafeImage
                        src={bundleCompanion.images[0] || ""}
                        alt={bundleCompanion.name}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="max-w-[180px] truncate text-xs font-semibold text-foreground hover:text-primary">
                        {bundleCompanion.name}
                      </p>
                      <p className="text-xs font-bold text-primary">
                        {formatPrice(
                          bundleCompanion.price,
                          settings.currencyLabel
                        )}
                      </p>
                    </div>
                  </Link>
                </div>

                <Button size="sm" onClick={handleAddBundle}>
                  Add Both ·{" "}
                  {formatPrice(
                    product.price + bundleCompanion.price,
                    settings.currencyLabel
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-14">
        <div
          role="tablist"
          aria-label="Product details tabs"
          className="flex flex-wrap gap-2 border-b border-border pb-3"
        >
          {(
            [
              { id: "description", label: "Description" },
              { id: "specs", label: "Specifications" },
              { id: "compatibility", label: "Compatibility" },
              { id: "reviews", label: `Reviews (${reviews.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? "bg-primary text-white"
                  : "text-muted hover:bg-surface hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {activeTab === "description" && (
            <div className="grid gap-8 rounded-card border border-border bg-surface p-6 shadow-soft md:grid-cols-2">
              <div className="space-y-3">
                <h2 className="text-lg font-bold text-foreground">
                  Built for Everyday Performance
                </h2>
                <p className="text-sm leading-relaxed text-muted">
                  {product.description}
                </p>
              </div>
              <div className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wide text-foreground">
                  Key Highlights
                </h3>
                <ul className="space-y-2.5">
                  {product.features.map((feat, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-foreground"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === "specs" && (
            <div className="overflow-hidden rounded-card border border-border bg-surface shadow-soft">
              <dl className="divide-y divide-border">
                {Object.entries(product.specs).map(([k, v]) => (
                  <div
                    key={k}
                    className="grid grid-cols-1 gap-1 px-6 py-4 sm:grid-cols-3"
                  >
                    <dt className="text-xs font-bold uppercase tracking-wide text-muted">
                      {k}
                    </dt>
                    <dd className="text-sm font-medium text-foreground sm:col-span-2">
                      {v}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {activeTab === "compatibility" && (
            <div className="rounded-card border border-border bg-surface p-6 shadow-soft">
              <h2 className="text-lg font-bold text-foreground">
                Verified Compatible Devices
              </h2>
              <p className="mt-1 text-sm text-muted">
                Tested across popular laptops used in Pakistan:
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {product.compatibility.map((comp) => (
                  <span
                    key={comp}
                    className="inline-flex items-center gap-1.5 rounded-full bg-pastel-mint/60 px-4 py-1.5 text-xs font-semibold text-[#111111]"
                  >
                    <Check className="h-3.5 w-3.5 text-emerald-700" />
                    {comp}
                  </span>
                ))}
              </div>
            </div>
          )}

          {activeTab === "reviews" && (
            <ReviewList
              productId={product.id}
              reviews={reviews}
              averageRating={product.rating}
            />
          )}
        </div>
      </div>

      {/* Related Products */}
      <section className="mt-16">
        <Carousel
          title="Related Accessories"
          subtitle="Pair your setup with these complementary picks."
        >
          {relatedProducts.map((item) => (
            <div key={item.id} className="w-[270px] shrink-0 snap-start">
              <ProductCard
                product={item}
                onQuickView={(p) => setQuickViewProduct(p)}
              />
            </div>
          ))}
        </Carousel>
      </section>

      {/* Recently Viewed */}
      {recentlyViewedProducts.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-6 text-xl font-bold text-foreground">
            Recently Viewed
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recentlyViewedProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onQuickView={(p) => setQuickViewProduct(p)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Sticky mobile bottom CTA bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-border bg-surface/95 px-4 py-3 shadow-soft-lg backdrop-blur-md lg:hidden">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-foreground">
            {product.name}
          </p>
          <p className="text-sm font-bold text-primary">
            {showPrice
              ? formatPrice(product.price, settings.currencyLabel)
              : "Price on request"}
          </p>
        </div>
        {showPrice ? (
          <Button
            size="sm"
            disabled={product.stock <= 0}
            onClick={handleAddToCart}
          >
            <ShoppingBag className="h-4 w-4" />
            Add to Cart
          </Button>
        ) : (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#25D366] px-4 text-xs font-semibold text-white"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>
        )}
      </div>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
