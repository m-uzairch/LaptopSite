"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ShoppingBag, Tag, Trash2, Truck } from "lucide-react";
import {
  useHydrated,
  useLiveProducts,
  useLiveSettings,
  validateCoupon,
} from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { isProductPriceVisible } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { useToastStore } from "@/store/toast";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { SafeImage } from "@/components/ui/SafeImage";
import { QuantityStepper } from "@/components/product/QuantityStepper";

export default function CartPage() {
  const hydrated = useHydrated();
  const items = useCartStore((s) => s.items);
  const appliedCouponCode = useCartStore((s) => s.appliedCouponCode);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const applyCouponCode = useCartStore((s) => s.applyCouponCode);

  const products = useLiveProducts(false);
  const settings = useLiveSettings();
  const showToast = useToastStore((s) => s.show);

  const [couponInput, setCouponInput] = useState("");
  const [discount, setDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);

  const resolvedItems = hydrated
    ? items
        .map((item) => {
          const product = products.find((p) => p.id === item.productId);
          if (!product) return null;
          if (!isProductPriceVisible(product.showPrice, settings.hideAllPrices)) {
            return null;
          }
          return { ...item, product };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x))
    : [];

  const subtotal = resolvedItems.reduce(
    (sum, entry) => sum + entry.product.price * entry.quantity,
    0
  );

  useEffect(() => {
    let active = true;
    async function check() {
      if (!appliedCouponCode || subtotal <= 0) {
        if (active) {
          setDiscount(0);
          setCouponMsg(null);
        }
        return;
      }
      const res = await validateCoupon(appliedCouponCode, subtotal);
      if (active) {
        setDiscount(res.valid ? res.discount : 0);
        setCouponMsg(res.message);
      }
    }
    check();
    return () => {
      active = false;
    };
  }, [appliedCouponCode, subtotal]);

  const qualifiesFree = subtotal >= settings.freeDeliveryThreshold || subtotal === 0;
  const deliveryFee = qualifiesFree ? 0 : settings.deliveryFee;
  const total = Math.max(0, subtotal - discount + deliveryFee);
  const remaining = Math.max(0, settings.freeDeliveryThreshold - subtotal);
  const progressPct = Math.min(
    100,
    Math.round((subtotal / Math.max(1, settings.freeDeliveryThreshold)) * 100)
  );

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await validateCoupon(couponInput, subtotal);
    if (!res.valid) {
      showToast({
        title: "Invalid coupon",
        description: res.message,
        variant: "error",
      });
      return;
    }
    applyCouponCode(res.coupon?.code ?? couponInput);
    setCouponInput("");
    showToast({
      title: "Coupon applied!",
      description: res.message,
      variant: "success",
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Shopping Cart" }]} />

      <h1 className="mb-8 text-3xl font-bold tracking-tight text-foreground">
        Shopping Cart
      </h1>

      {!hydrated ? (
        <div className="rounded-card border border-border bg-surface p-8 text-sm text-muted">
          Loading your cart...
        </div>
      ) : resolvedItems.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-7 w-7" />}
          title="Your cart is empty"
          description="Looks like you haven't added any laptop accessories yet."
          actionLabel="Explore the Shop"
          actionHref="/shop"
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <div className="rounded-card border border-border bg-surface p-4 shadow-soft">
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <Truck className="h-4 w-4 text-primary" />
                {qualifiesFree ? (
                  <span>You unlocked Free Nationwide Delivery!</span>
                ) : (
                  <span>
                    Add{" "}
                    <strong className="text-primary">
                      {formatPrice(remaining, settings.currencyLabel)}
                    </strong>{" "}
                    more for free delivery
                  </span>
                )}
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-background">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="space-y-3">
              {resolvedItems.map((entry) => (
                <div
                  key={`${entry.productId}-${entry.selectedColor || "default"}`}
                  className="flex flex-col gap-4 rounded-card border border-border bg-surface p-4 shadow-soft sm:flex-row sm:items-center"
                >
                  <Link
                    href={`/product/${entry.product.slug}`}
                    className="relative h-24 w-28 shrink-0 overflow-hidden rounded-2xl bg-background"
                  >
                    <SafeImage
                      src={entry.product.images[0] || ""}
                      alt={entry.product.name}
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="min-w-0 flex-1 space-y-1">
                    <Link
                      href={`/product/${entry.product.slug}`}
                      className="text-base font-bold text-foreground hover:text-primary"
                    >
                      {entry.product.name}
                    </Link>
                    {entry.selectedColor && (
                      <p className="text-xs text-muted">
                        Color: {entry.selectedColor}
                      </p>
                    )}
                    <p className="text-sm font-semibold text-primary">
                      {formatPrice(entry.product.price, settings.currencyLabel)}{" "}
                      <span className="text-xs font-normal text-muted">
                        each
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <QuantityStepper
                      value={entry.quantity}
                      max={entry.product.stock}
                      onChange={(qty) =>
                        updateQuantity(
                          entry.productId,
                          qty,
                          entry.selectedColor
                        )
                      }
                    />
                    <p className="w-24 text-right text-base font-bold text-foreground">
                      {formatPrice(
                        entry.product.price * entry.quantity,
                        settings.currencyLabel
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        removeItem(entry.productId, entry.selectedColor)
                      }
                      aria-label={`Remove ${entry.product.name}`}
                      className="rounded-full p-2 text-muted hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-5 rounded-card border border-border bg-surface p-6 shadow-soft">
              <h2 className="text-lg font-bold text-foreground">
                Order Summary
              </h2>

              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="WELCOME10 or SETUP500"
                    className="h-10 w-full rounded-full border border-border bg-background pl-9 pr-3 text-xs text-foreground placeholder:text-muted focus:border-primary focus:outline-none"
                  />
                </div>
                <Button type="submit" variant="outline" size="sm">
                  Apply
                </Button>
              </form>

              {appliedCouponCode && couponMsg && (
                <div className="flex items-center justify-between rounded-xl bg-pastel-mint/60 px-3 py-2 text-xs font-medium text-[#111111]">
                  <span>{couponMsg}</span>
                  <button
                    type="button"
                    onClick={() => applyCouponCode(null)}
                    className="font-bold underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}

              <div className="space-y-2.5 border-t border-border pt-4 text-sm">
                <div className="flex justify-between text-muted">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal, settings.currencyLabel)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between font-medium text-emerald-600">
                    <span>Coupon Discount</span>
                    <span>-{formatPrice(discount, settings.currencyLabel)}</span>
                  </div>
                )}
                <div className="flex justify-between text-muted">
                  <span>Delivery</span>
                  <span>
                    {deliveryFee === 0
                      ? "Free"
                      : formatPrice(deliveryFee, settings.currencyLabel)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-border pt-3 text-lg font-bold text-foreground">
                  <span>Total</span>
                  <span>{formatPrice(total, settings.currencyLabel)}</span>
                </div>
              </div>

              <Link href="/checkout" className="block">
                <Button className="w-full" size="lg">
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

