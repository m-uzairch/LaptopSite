"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Banknote,
  Building2,
  CheckCircle2,
  MessageCircle,
  Smartphone,
} from "lucide-react";
import { PAKISTAN_CITIES } from "@/data/settings";
import {
  createOrder,
  useHydrated,
  useLiveProducts,
  useLiveSettings,
  validateCoupon,
} from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { buildWhatsAppUrl, isProductPriceVisible } from "@/lib/utils";
import { CheckoutFormValues, checkoutSchema } from "@/lib/validators";
import { useCartStore } from "@/store/cart";
import { useToastStore } from "@/store/toast";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { SafeImage } from "@/components/ui/SafeImage";

/** Validated checkout form with Pakistani phone rules, payment methods, order persistence, and WhatsApp confirmation. */
export function CheckoutForm() {
  const router = useRouter();
  const hydrated = useHydrated();
  const items = useCartStore((s) => s.items);
  const appliedCouponCode = useCartStore((s) => s.appliedCouponCode);
  const clearCart = useCartStore((s) => s.clearCart);
  const products = useLiveProducts(false);
  const settings = useLiveSettings();
  const showToast = useToastStore((s) => s.show);

  const [discount, setDiscount] = useState(0);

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
        if (active) setDiscount(0);
        return;
      }
      const res = await validateCoupon(appliedCouponCode, subtotal);
      if (active) setDiscount(res.valid ? res.discount : 0);
    }
    recalc();
    return () => {
      active = false;
    };
  }, [appliedCouponCode, subtotal]);

  const deliveryFee =
    subtotal >= settings.freeDeliveryThreshold || subtotal === 0
      ? 0
      : settings.deliveryFee;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      city: "Lahore",
      paymentMethod: "cod",
    },
  });

  const selectedPayment = watch("paymentMethod");
  const watchedValues = watch();

  if (!hydrated) {
    return (
      <div className="rounded-card border border-border bg-surface p-8 text-sm text-muted">
        Loading checkout...
      </div>
    );
  }

  if (resolvedItems.length === 0) {
    return (
      <EmptyState
        title="No items ready for checkout"
        description="Add items to your cart before placing an order."
        actionLabel="Return to Shop"
        actionHref="/shop"
      />
    );
  }

  const onSubmit = async (values: CheckoutFormValues) => {
    const order = await createOrder({
      customerName: values.customerName,
      phone: values.phone,
      email: values.email,
      city: values.city,
      address: values.address,
      notes: values.notes,
      paymentMethod: values.paymentMethod,
      items: resolvedItems.map((entry) => ({
        productId: entry.product.id,
        name: entry.product.name,
        slug: entry.product.slug,
        image: entry.product.images[0] || "",
        price: entry.product.price,
        quantity: entry.quantity,
        selectedColor: entry.selectedColor,
      })),
      subtotal,
      discount,
      couponCode: appliedCouponCode ?? undefined,
      deliveryFee,
      total,
    });

    clearCart();
    showToast({
      title: "Order placed!",
      description: `Order ${order.id} confirmed.`,
      variant: "success",
    });
    router.push(`/order-success?orderId=${encodeURIComponent(order.id)}`);
  };

  const whatsappSummary = [
    `Assalam-o-Alaikum ${settings.brandName}! I would like to confirm my order:`,
    ...resolvedItems.map(
      (i) =>
        `• ${i.quantity}x ${i.product.name}${i.selectedColor ? ` (${i.selectedColor})` : ""} — ${formatPrice(i.product.price * i.quantity, settings.currencyLabel)}`
    ),
    `Total: ${formatPrice(total, settings.currencyLabel)} (${selectedPayment.toUpperCase()})`,
    watchedValues.customerName ? `Name: ${watchedValues.customerName}` : "",
    watchedValues.phone ? `Phone: ${watchedValues.phone}` : "",
    watchedValues.city ? `City: ${watchedValues.city}` : "",
    watchedValues.address ? `Address: ${watchedValues.address}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="grid gap-8 lg:grid-cols-12"
    >
      <div className="space-y-6 lg:col-span-7">
        <div className="space-y-4 rounded-card border border-border bg-surface p-6 shadow-soft">
          <h2 className="text-lg font-bold text-foreground">
            Delivery Information
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              placeholder="Hamza Tariq"
              error={errors.customerName?.message}
              {...register("customerName")}
            />
            <Input
              label="Mobile Number (Pakistan)"
              placeholder="03001234567"
              error={errors.phone?.message}
              {...register("phone")}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              error={errors.email?.message}
              {...register("email")}
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted">
                City
              </label>
              <select
                {...register("city")}
                className="h-11 w-full rounded-2xl border border-border bg-surface px-4 text-sm text-foreground focus:border-primary focus:outline-none"
              >
                {PAKISTAN_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
              {errors.city && (
                <p className="text-xs font-medium text-red-600">
                  {errors.city.message}
                </p>
              )}
            </div>
          </div>

          <Input
            label="Complete Street Address"
            placeholder="House #, Street #, Sector/Block, Nearest Landmark"
            error={errors.address?.message}
            {...register("address")}
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wide text-muted">
              Order Notes (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="Delivery timing preference or call instructions..."
              {...register("notes")}
              className="w-full rounded-2xl border border-border bg-surface p-3 text-sm text-foreground placeholder:text-muted/70 focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-4 rounded-card border border-border bg-surface p-6 shadow-soft">
          <h2 className="text-lg font-bold text-foreground">Payment Method</h2>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setValue("paymentMethod", "cod")}
              className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                selectedPayment === "cod"
                  ? "border-primary bg-primary/5 shadow-soft"
                  : "border-border hover:bg-background"
              }`}
            >
              <div className="flex items-center gap-3">
                <Banknote className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm font-bold text-foreground">
                    Cash on Delivery (Recommended)
                  </p>
                  <p className="text-xs text-muted">
                    Pay in cash to the courier rider when your parcel arrives.
                  </p>
                </div>
              </div>
              {selectedPayment === "cod" && (
                <CheckCircle2 className="h-5 w-5 text-primary" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setValue("paymentMethod", "bank")}
              className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                selectedPayment === "bank"
                  ? "border-primary bg-primary/5 shadow-soft"
                  : "border-border hover:bg-background"
              }`}
            >
              <div className="flex items-center gap-3">
                <Building2 className="h-5 w-5 text-muted" />
                <div>
                  <p className="text-sm font-bold text-foreground">
                    Bank Transfer (IBFT){" "}
                    <span className="ml-1 rounded-full bg-pastel-peach px-2 py-0.5 text-[10px] font-semibold text-[#111111]">
                      Coming soon
                    </span>
                  </p>
                  <p className="text-xs text-muted">
                    Automated IBFT verification launches in Stage 2; select to
                    request bank details via WhatsApp.
                  </p>
                </div>
              </div>
              {selectedPayment === "bank" && (
                <CheckCircle2 className="h-5 w-5 text-primary" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setValue("paymentMethod", "wallet")}
              className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                selectedPayment === "wallet"
                  ? "border-primary bg-primary/5 shadow-soft"
                  : "border-border hover:bg-background"
              }`}
            >
              <div className="flex items-center gap-3">
                <Smartphone className="h-5 w-5 text-muted" />
                <div>
                  <p className="text-sm font-bold text-foreground">
                    JazzCash / Easypaisa{" "}
                    <span className="ml-1 rounded-full bg-pastel-peach px-2 py-0.5 text-[10px] font-semibold text-[#111111]">
                      Coming soon
                    </span>
                  </p>
                  <p className="text-xs text-muted">
                    Instant mobile wallet gateway coming soon; confirm via
                    WhatsApp if preferred.
                  </p>
                </div>
              </div>
              {selectedPayment === "wallet" && (
                <CheckCircle2 className="h-5 w-5 text-primary" />
              )}
            </button>
          </div>
        </div>
      </div>

      <aside className="lg:col-span-5">
        <div className="sticky top-24 space-y-5 rounded-card border border-border bg-surface p-6 shadow-soft">
          <h2 className="text-lg font-bold text-foreground">Order Summary</h2>

          <ul className="max-h-72 space-y-3 overflow-y-auto pr-1">
            {resolvedItems.map((entry) => (
              <li
                key={`${entry.productId}-${entry.selectedColor || "default"}`}
                className="flex items-center gap-3"
              >
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border bg-background">
                  <SafeImage
                    src={entry.product.images[0] || ""}
                    alt={entry.product.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {entry.product.name}
                  </p>
                  <p className="text-xs text-muted">
                    Qty {entry.quantity}
                    {entry.selectedColor ? ` · ${entry.selectedColor}` : ""}
                  </p>
                </div>
                <p className="text-sm font-bold text-foreground">
                  {formatPrice(
                    entry.product.price * entry.quantity,
                    settings.currencyLabel
                  )}
                </p>
              </li>
            ))}
          </ul>

          <div className="space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal, settings.currencyLabel)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between font-medium text-emerald-600">
                <span>Discount ({appliedCouponCode})</span>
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
              <span>Total Payable</span>
              <span className="text-primary">
                {formatPrice(total, settings.currencyLabel)}
              </span>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <Button
              type="submit"
              isLoading={isSubmitting}
              size="lg"
              className="w-full"
            >
              Place Order ({formatPrice(total, settings.currencyLabel)})
            </Button>

            <a
              href={buildWhatsAppUrl(settings.whatsappNumber, whatsappSummary)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 text-sm font-semibold text-white shadow-soft hover:brightness-95"
            >
              <MessageCircle className="h-4 w-4" />
              Confirm order on WhatsApp
            </a>
          </div>
        </div>
      </aside>
    </form>
  );
}

