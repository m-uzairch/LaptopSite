"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ShoppingBag, Tag, Trash2, Truck, X } from "lucide-react";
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
import { Button } from "@/components/ui/Button";
import { SafeImage } from "@/components/ui/SafeImage";
import { QuantityStepper } from "@/components/product/QuantityStepper";

/** Slide-in cart drawer with free-delivery bar, coupon field, and checkout link. */
export function CartDrawer() {
  const hydrated = useHydrated();
  const isOpen = useCartStore((s) => s.isDrawerOpen);
  const closeDrawer = useCartStore((s) => s.closeDrawer);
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
    async function recalc() {
      if (!appliedCouponCode || subtotal <= 0) {
        if (active) {
          setDiscount(0);
          setCouponMsg(null);
        }
        return;
      }
      const res = await validateCoupon(appliedCouponCode, subtotal);
      if (active) {
        if (res.valid) {
          setDiscount(res.discount);
          setCouponMsg(res.message);
        } else {
          setDiscount(0);
          setCouponMsg(res.message);
        }
      }
    }
    recalc();
    return () => {
      active = false;
    };
  }, [appliedCouponCode, subtotal]);

  const qualifiesFreeDelivery =
    subtotal >= settings.freeDeliveryThreshold || subtotal === 0;
  const deliveryFee = qualifiesFreeDelivery ? 0 : settings.deliveryFee;
  const total = Math.max(0, subtotal - discount + deliveryFee);
  const remainingForFree = Math.max(0, settings.freeDeliveryThreshold - subtotal);
  const progressPct = Math.min(
    100,
    Math.round((subtotal / Math.max(1, settings.freeDeliveryThreshold)) * 100)
  );

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await validateCoupon(couponInput, subtotal);
    if (!res.valid) {
      showToast({
        title: "Coupon not applied",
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
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            aria-label="Shopping cart"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-border bg-surface shadow-soft-lg"
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-primary" />
                <h2 className="text-base font-bold text-foreground">
                  Your Cart ({resolvedItems.reduce((s, i) => s + i.quantity, 0)})
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close cart"
                className="rounded-full p-2 text-muted hover:bg-background hover:text-foreground cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {resolvedItems.length > 0 && (
              <div className="border-b border-border bg-background/60 px-5 py-3">
                <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                  <Truck className="h-4 w-4 text-primary" />
                  {qualifiesFreeDelivery ? (
                    <span>You unlocked Free Nationwide Delivery!</span>
                  ) : (
                    <span>
                      Add{" "}
                      <strong>
                        {formatPrice(remainingForFree, settings.currencyLabel)}
                      </strong>{" "}
                      more for free delivery
                    </span>
                  )}
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {resolvedItems.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-pastel-lavender/60 text-primary">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <p className="text-base font-semibold text-foreground">
                    Your cart is empty
                  </p>
                  <p className="mt-1 max-w-xs text-sm text-muted">
                    Explore stands, USB-C hubs, mechanical keyboards, and GaN
                    chargers built for your setup.
                  </p>
                  <Link href="/shop" onClick={closeDrawer} className="mt-6">
                    <Button>Browse Accessories</Button>
                  </Link>
                </div>
              ) : (
                <ul className="space-y-4">
                  {resolvedItems.map((entry) => (
                    <li
                      key={`${entry.productId}-${entry.selectedColor || "default"}`}
                      className="flex gap-3.5 rounded-2xl border border-border bg-background/40 p-3"
                    >
                      <Link
                        href={`/product/${entry.product.slug}`}
                        onClick={closeDrawer}
                        className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-surface"
                      >
                        <SafeImage
                          src={entry.product.images[0] || ""}
                          alt={entry.product.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link
                              href={`/product/${entry.product.slug}`}
                              onClick={closeDrawer}
                              className="line-clamp-1 text-sm font-semibold text-foreground hover:text-primary"
                            >
                              {entry.product.name}
                            </Link>
                            {entry.selectedColor && (
                              <p className="text-xs text-muted">
                                Color: {entry.selectedColor}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              removeItem(entry.productId, entry.selectedColor)
                            }
                            aria-label={`Remove ${entry.product.name}`}
                            className="rounded-full p-1 text-muted hover:bg-red-50 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <QuantityStepper
                            size="sm"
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
                          <p className="text-sm font-bold text-foreground">
                            {formatPrice(
                              entry.product.price * entry.quantity,
                              settings.currencyLabel
                            )}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {resolvedItems.length > 0 && (
              <div className="border-t border-border bg-surface p-5 space-y-4">
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Coupon code (e.g. WELCOME10)"
                      className="h-10 w-full rounded-full border border-border bg-background pl-9 pr-3 text-xs text-foreground placeholder:text-muted focus:border-primary focus:outline-none"
                    />
                  </div>
                  <Button type="submit" variant="outline" size="sm">
                    Apply
                  </Button>
                </form>

                {appliedCouponCode && couponMsg && (
                  <div className="flex items-center justify-between rounded-xl bg-pastel-mint/50 px-3 py-1.5 text-xs font-medium text-[#111111]">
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

                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-muted">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal, settings.currencyLabel)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-medium">
                      <span>Discount</span>
                      <span>
                        -{formatPrice(discount, settings.currencyLabel)}
                      </span>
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
                  <div className="flex justify-between border-t border-border pt-2 text-base font-bold text-foreground">
                    <span>Total</span>
                    <span>{formatPrice(total, settings.currencyLabel)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <Link href="/cart" onClick={closeDrawer}>
                    <Button variant="outline" className="w-full">
                      View Cart
                    </Button>
                  </Link>
                  <Link href="/checkout" onClick={closeDrawer}>
                    <Button className="w-full">
                      Checkout <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

