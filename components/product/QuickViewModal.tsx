"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, ShoppingBag, X } from "lucide-react";
import { useLiveSettings } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { buildWhatsAppUrl, isProductPriceVisible } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { useToastStore } from "@/store/toast";
import { Product } from "@/types";
import { Button } from "@/components/ui/Button";
import { SafeImage } from "@/components/ui/SafeImage";
import { ColorSwatch } from "./ColorSwatch";
import { QuantityStepper } from "./QuantityStepper";
import { RatingStars } from "./RatingStars";

export type QuickViewModalProps = {
  product: Product | null;
  onClose: () => void;
};

/** Quick-view product modal triggered from product cards. */
export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (product) {
      window.addEventListener("keydown", onKeyDown);
      return () => window.removeEventListener("keydown", onKeyDown);
    }
  }, [product, onClose]);

  if (!product) return null;

  return <QuickViewModalBody key={product.id} product={product} onClose={onClose} />;
}

function QuickViewModalBody({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const settings = useLiveSettings();
  const addItem = useCartStore((s) => s.addItem);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const showToast = useToastStore((s) => s.show);

  const [selectedColor, setSelectedColor] = useState<string | undefined>(
    product.colors?.[0]?.name
  );
  const [quantity, setQuantity] = useState(1);

  const showPrice = isProductPriceVisible(
    product.showPrice,
    settings.hideAllPrices
  );
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hi ${settings.brandName}, please share the price for "${product.name}" (SKU: ${product.sku}).`
  );

  const handleAdd = () => {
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
    onClose();
    openDrawer();
  };

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/50 backdrop-blur-xs"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          className="relative z-10 grid w-full max-w-2xl overflow-hidden rounded-card-lg border border-border bg-surface shadow-soft-lg md:grid-cols-2"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick view"
            className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 text-foreground shadow-soft hover:bg-background cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="relative aspect-square bg-background md:aspect-auto">
            <SafeImage
              src={product.images[0] || ""}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, 350px"
              className="object-cover"
            />
          </div>

          <div className="flex flex-col justify-between p-6">
            <div className="space-y-3">
              <RatingStars
                rating={product.rating}
                reviewCount={product.reviewCount}
              />
              <h3 className="text-xl font-bold text-foreground">
                {product.name}
              </h3>

              {showPrice ? (
                <div className="flex items-baseline gap-2.5">
                  <span className="text-2xl font-bold text-primary">
                    {formatPrice(product.price, settings.currencyLabel)}
                  </span>
                  {product.compareAtPrice &&
                    product.compareAtPrice > product.price && (
                      <span className="text-sm text-muted line-through">
                        {formatPrice(
                          product.compareAtPrice,
                          settings.currencyLabel
                        )}
                      </span>
                    )}
                </div>
              ) : (
                <p className="inline-block rounded-full bg-pastel-lavender px-3 py-1 text-sm font-semibold text-[#111111]">
                  Price on request
                </p>
              )}

              <p className="text-sm leading-relaxed text-muted">
                {product.shortDescription}
              </p>

              {product.colors && product.colors.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <p className="text-xs font-semibold text-muted">
                    Color: <span className="text-foreground">{selectedColor}</span>
                  </p>
                  <ColorSwatch
                    colors={product.colors}
                    selected={selectedColor}
                    onSelect={setSelectedColor}
                  />
                </div>
              )}
            </div>

            <div className="mt-6 space-y-3">
              {showPrice ? (
                <div className="flex items-center gap-3">
                  <QuantityStepper
                    value={quantity}
                    max={Math.max(1, product.stock)}
                    onChange={setQuantity}
                  />
                  <Button
                    onClick={handleAdd}
                    disabled={product.stock <= 0}
                    className="flex-1"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    {product.stock <= 0 ? "Out of stock" : "Add to Cart"}
                  </Button>
                </div>
              ) : (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 text-sm font-semibold text-white hover:brightness-95"
                >
                  <MessageCircle className="h-4 w-4" />
                  Ask price on WhatsApp
                </a>
              )}

              <Link
                href={`/product/${product.slug}`}
                onClick={onClose}
                className="block text-center text-xs font-semibold text-primary hover:underline"
              >
                View full specifications &amp; reviews →
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
