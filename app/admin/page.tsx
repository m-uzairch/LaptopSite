"use client";

import Link from "next/link";
import {
  AlertTriangle,
  Banknote,
  ExternalLink,
  EyeOff,
  Package,
  Plus,
  ShoppingCart,
  Tag,
} from "lucide-react";
import {
  useHydrated,
  useLiveOrders,
  useLiveProducts,
  useLiveSettings,
} from "@/lib/api";
import { formatPrice, formatShortDate } from "@/lib/format";
import { StatCard } from "@/components/admin/StatCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export default function AdminDashboardPage() {
  const hydrated = useHydrated();
  const products = useLiveProducts(true);
  const orders = useLiveOrders();
  const settings = useLiveSettings();

  if (!hydrated) {
    return (
      <div className="text-sm text-muted">Loading dashboard metrics...</div>
    );
  }

  const visibleCount = products.filter((p) => p.isVisible).length;
  const hiddenCount = products.length - visibleCount;
  const hiddenPriceCount = products.filter((p) => !p.showPrice).length;
  const lowStock = products.filter((p) => p.stock <= 5);
  const totalRevenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Store Dashboard
          </h1>
          <p className="text-xs text-muted">
            Live overview of catalog visibility, inventory, and orders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/">
            <Button variant="outline" size="sm">
              <ExternalLink className="h-4 w-4" />
              View Store
            </Button>
          </Link>
          <Link href="/admin/products/new">
            <Button size="sm">
              <Plus className="h-4 w-4" />
              Add Product
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total Products"
          value={products.length}
          sublabel={`${visibleCount} visible · ${hiddenCount} hidden`}
          icon={<Package className="h-5 w-5" />}
          toneClass="bg-pastel-lavender text-[#111111]"
        />
        <StatCard
          label="Visible vs Hidden"
          value={`${visibleCount} / ${hiddenCount}`}
          sublabel="Storefront availability"
          icon={<EyeOff className="h-5 w-5" />}
          toneClass="bg-pastel-sky text-[#111111]"
        />
        <StatCard
          label="Hidden Prices"
          value={
            settings.hideAllPrices
              ? `All (${products.length})`
              : hiddenPriceCount
          }
          sublabel={
            settings.hideAllPrices
              ? "Global hide-all active"
              : "Per-product price hidden"
          }
          icon={<Tag className="h-5 w-5" />}
          toneClass="bg-pastel-peach text-[#111111]"
        />
        <StatCard
          label="Total Orders"
          value={orders.length}
          sublabel={`${orders.filter((o) => o.status === "Pending").length} pending`}
          icon={<ShoppingCart className="h-5 w-5" />}
          toneClass="bg-pastel-mint text-[#111111]"
        />
        <StatCard
          label="Mock Revenue"
          value={formatPrice(totalRevenue, settings.currencyLabel)}
          sublabel="Excludes cancelled orders"
          icon={<Banknote className="h-5 w-5" />}
          toneClass="bg-primary/15 text-primary"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-border bg-surface p-5 shadow-soft lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              <h2 className="text-sm font-bold text-foreground">
                Low-Stock Alerts (Stock ≤ 5)
              </h2>
            </div>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Manage all
            </Link>
          </div>

          {lowStock.length === 0 ? (
            <p className="text-xs text-muted">
              All products have healthy inventory levels.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {lowStock.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-foreground">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-muted">SKU: {item.sku}</p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Badge tone={item.stock === 0 ? "danger" : "warning"}>
                      {item.stock} left
                    </Badge>
                    <Link
                      href={`/admin/products/${item.id}`}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      Edit
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-surface p-5 shadow-soft lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-foreground">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-primary hover:underline"
            >
              View all orders →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border text-[11px] uppercase text-muted">
                <tr>
                  <th className="py-2 pr-3">Order</th>
                  <th className="py-2 pr-3">Customer</th>
                  <th className="py-2 pr-3">City</th>
                  <th className="py-2 pr-3">Total</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.slice(0, 6).map((order) => (
                  <tr key={order.id}>
                    <td className="py-3 pr-3 font-bold text-foreground">
                      {order.id}
                    </td>
                    <td className="py-3 pr-3 text-foreground">
                      {order.customerName}
                    </td>
                    <td className="py-3 pr-3 text-muted">{order.city}</td>
                    <td className="py-3 pr-3 font-semibold text-foreground">
                      {formatPrice(order.total, settings.currencyLabel)}
                    </td>
                    <td className="py-3 pr-3">
                      <Badge
                        tone={
                          order.status === "Delivered"
                            ? "success"
                            : order.status === "Cancelled"
                              ? "danger"
                              : order.status === "Pending"
                                ? "warning"
                                : "sky"
                        }
                      >
                        {order.status}
                      </Badge>
                    </td>
                    <td className="py-3 text-muted">
                      {formatShortDate(order.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

