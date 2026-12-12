"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, MessageCircle, Package, ArrowRight } from "lucide-react";
import { useHydrated, useLiveOrders, useLiveSettings } from "@/lib/api";
import { formatPrice, formatShortDate } from "@/lib/format";
import { buildWhatsAppUrl } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const hydrated = useHydrated();
  const orders = useLiveOrders();
  const settings = useLiveSettings();

  const order = hydrated ? orders.find((o) => o.id === orderId) : undefined;

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <div className="rounded-card-lg border border-border bg-surface p-8 text-center shadow-soft-lg">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-pastel-mint text-emerald-700">
          <CheckCircle2 className="h-9 w-9" />
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Order Confirmed!
        </h1>
        <p className="mt-2 text-sm text-muted">
          Thank you for shopping with {settings.brandName}. Your parcel is being
          prepared for dispatch.
        </p>

        {orderId && (
          <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-pastel-lavender/70 px-4 py-1.5 text-sm font-bold text-[#111111]">
            <Package className="h-4 w-4 text-primary" />
            Order ID: {orderId}
          </div>
        )}

        {order && (
          <div className="mt-8 space-y-4 rounded-2xl border border-border bg-background/60 p-5 text-left text-sm">
            <div className="flex flex-wrap justify-between gap-2 border-b border-border pb-3">
              <div>
                <p className="text-xs text-muted">Customer</p>
                <p className="font-semibold text-foreground">
                  {order.customerName} ({order.phone})
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted">Date</p>
                <p className="font-semibold text-foreground">
                  {formatShortDate(order.createdAt)}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs text-muted">Delivery Address</p>
              <p className="font-medium text-foreground">
                {order.address}, {order.city}
              </p>
            </div>

            <div className="space-y-1.5 border-t border-border pt-3">
              {order.items.map((item) => (
                <div
                  key={`${item.productId}-${item.selectedColor || "d"}`}
                  className="flex justify-between text-xs"
                >
                  <span className="text-foreground">
                    {item.quantity} × {item.name}
                    {item.selectedColor ? ` (${item.selectedColor})` : ""}
                  </span>
                  <span className="font-semibold text-foreground">
                    {formatPrice(
                      item.price * item.quantity,
                      settings.currencyLabel
                    )}
                  </span>
                </div>
              ))}
              <div className="flex justify-between border-t border-border pt-2 text-base font-bold text-primary">
                <span>Total ({order.paymentMethod.toUpperCase()})</span>
                <span>{formatPrice(order.total, settings.currencyLabel)}</span>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {order && (
            <a
              href={buildWhatsAppUrl(
                settings.whatsappNumber,
                `Hi ${settings.brandName}! I just placed order ${order.id} (Total: ${formatPrice(order.total, settings.currencyLabel)}) for delivery to ${order.city}.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#25D366] px-6 text-sm font-semibold text-white hover:brightness-95"
            >
              <MessageCircle className="h-4 w-4" />
              Confirm on WhatsApp
            </a>
          )}
          <Link href="/shop">
            <Button variant="outline">
              Continue Shopping <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-14 text-center text-sm text-muted">
          Loading order details...
        </div>
      }
    >
      <OrderSuccessContent />
    </Suspense>
  );
}

