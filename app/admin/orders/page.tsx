"use client";

import { useState } from "react";
import { Eye, X } from "lucide-react";
import {
  updateOrderStatus,
  useHydrated,
  useLiveOrders,
  useLiveSettings,
} from "@/lib/api";
import { formatPrice, formatShortDate } from "@/lib/format";
import { useToastStore } from "@/store/toast";
import { Order, OrderStatus } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { SafeImage } from "@/components/ui/SafeImage";

const STATUSES: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Shipped",
  "Delivered",
  "Cancelled",
];

export default function AdminOrdersPage() {
  const hydrated = useHydrated();
  const orders = useLiveOrders();
  const settings = useLiveSettings();
  const showToast = useToastStore((s) => s.show);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  if (!hydrated) {
    return <div className="text-sm text-muted">Loading orders...</div>;
  }

  const filtered =
    statusFilter === "all"
      ? orders
      : orders.filter((o) => o.status === statusFilter);

  const handleStatusChange = async (id: string, status: OrderStatus) => {
    const updated = await updateOrderStatus(id, status);
    if (updated && selectedOrder?.id === id) {
      setSelectedOrder(updated);
    }
    showToast({
      title: `Order ${id} → ${status}`,
      variant: "success",
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Orders ({orders.length})
          </h1>
          <p className="text-xs text-muted">
            Orders placed via checkout appear here immediately.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-full border border-border bg-surface px-4 text-xs font-semibold text-foreground"
        >
          <option value="all">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-background/70 text-[11px] font-bold uppercase text-muted">
              <tr>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((order) => (
                <tr key={order.id} className="hover:bg-background/40">
                  <td className="px-4 py-3 font-bold text-foreground">
                    {order.id}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-foreground">
                      {order.customerName}
                    </p>
                    <p className="text-[11px] text-muted">{order.phone}</p>
                  </td>
                  <td className="px-4 py-3 text-muted">{order.city}</td>
                  <td className="px-4 py-3 text-foreground">
                    {order.items.reduce((s, i) => s + i.quantity, 0)}
                  </td>
                  <td className="px-4 py-3 font-bold text-foreground">
                    {formatPrice(order.total, settings.currencyLabel)}
                  </td>
                  <td className="px-4 py-3 uppercase text-muted">
                    {order.paymentMethod}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      aria-label={`Change status for ${order.id}`}
                      value={order.status}
                      onChange={(e) =>
                        handleStatusChange(
                          order.id,
                          e.target.value as OrderStatus
                        )
                      }
                      className="h-8 rounded-full border border-border bg-background px-2.5 text-[11px] font-semibold text-foreground cursor-pointer"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-muted whitespace-nowrap">
                    {formatShortDate(order.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-[11px] font-semibold text-primary hover:bg-background cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order detail drawer */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            onClick={() => setSelectedOrder(null)}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
          />
          <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-border bg-surface p-6 shadow-soft-lg overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h2 className="text-lg font-bold text-foreground">
                  Order {selectedOrder.id}
                </h2>
                <p className="text-xs text-muted">
                  {formatShortDate(selectedOrder.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order drawer"
                className="rounded-full p-1.5 text-muted hover:bg-background cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-5 text-xs">
              <div className="space-y-1 rounded-2xl border border-border bg-background/60 p-4">
                <p className="font-bold text-foreground">Customer &amp; Delivery</p>
                <p className="text-foreground">{selectedOrder.customerName}</p>
                <p className="text-muted">
                  {selectedOrder.phone} · {selectedOrder.email}
                </p>
                <p className="text-muted">
                  {selectedOrder.address}, {selectedOrder.city}
                </p>
                {selectedOrder.notes && (
                  <p className="pt-1 italic text-muted">
                    Note: {selectedOrder.notes}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <p className="font-bold text-foreground">Update Status</p>
                <div className="flex flex-wrap gap-1.5">
                  {STATUSES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleStatusChange(selectedOrder.id, st)}
                      className={`rounded-full px-3 py-1 font-semibold cursor-pointer ${
                        selectedOrder.status === st
                          ? "bg-primary text-white"
                          : "border border-border bg-background text-muted"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="font-bold text-foreground">Items</p>
                {selectedOrder.items.map((item) => (
                  <div
                    key={`${item.productId}-${item.selectedColor || "d"}`}
                    className="flex items-center gap-3 rounded-xl border border-border p-2.5"
                  >
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-background">
                      <SafeImage
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-foreground">
                        {item.name}
                      </p>
                      <p className="text-muted">
                        Qty {item.quantity} ×{" "}
                        {formatPrice(item.price, settings.currencyLabel)}
                      </p>
                    </div>
                    <Badge tone="default">
                      {formatPrice(
                        item.price * item.quantity,
                        settings.currencyLabel
                      )}
                    </Badge>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 border-t border-border pt-4">
                <div className="flex justify-between text-muted">
                  <span>Subtotal</span>
                  <span>
                    {formatPrice(selectedOrder.subtotal, settings.currencyLabel)}
                  </span>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount ({selectedOrder.couponCode})</span>
                    <span>
                      -{formatPrice(selectedOrder.discount, settings.currencyLabel)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-muted">
                  <span>Delivery</span>
                  <span>
                    {selectedOrder.deliveryFee === 0
                      ? "Free"
                      : formatPrice(
                          selectedOrder.deliveryFee,
                          settings.currencyLabel
                        )}
                  </span>
                </div>
                <div className="flex justify-between border-t border-border pt-2 text-sm font-bold text-foreground">
                  <span>Total</span>
                  <span>
                    {formatPrice(selectedOrder.total, settings.currencyLabel)}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

