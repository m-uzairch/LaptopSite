"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ColumnDef, RowSelectionState } from "@tanstack/react-table";
import {
  Copy,
  Download,
  ExternalLink,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import {
  bulkDeleteProducts,
  bulkUpdateProducts,
  deleteProduct,
  duplicateProduct,
  importProducts,
  restoreProduct,
  updateProduct,
  useHydrated,
  useLiveCategories,
  useLiveProducts,
  useLiveSettings,
} from "@/lib/api";
import { formatShortDate } from "@/lib/format";
import { useToastStore } from "@/store/toast";
import { Product } from "@/types";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import { DataTable } from "@/components/admin/DataTable";
import { InlinePriceEdit } from "@/components/admin/InlinePriceEdit";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SafeImage } from "@/components/ui/SafeImage";

function ProductsManagerContent() {
  const hydrated = useHydrated();
  const searchParams = useSearchParams();
  const products = useLiveProducts(true);
  const categories = useLiveCategories(true);
  const settings = useLiveSettings();
  const showToast = useToastStore((s) => s.show);

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [catFilter, setCatFilter] = useState("all");
  const [visFilter, setVisFilter] = useState<"all" | "visible" | "hidden">(
    "all"
  );
  const [priceFilter, setPriceFilter] = useState<"all" | "shown" | "hidden">(
    "all"
  );
  const [stockFilter, setStockFilter] = useState<"all" | "low" | "out">("all");
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [bulkCategory, setBulkCategory] = useState(
    categories[0]?.slug ?? "laptop-stands-risers"
  );
  const [bulkPct, setBulkPct] = useState("10");

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (query.trim()) {
        const q = query.toLowerCase();
        if (
          !p.name.toLowerCase().includes(q) &&
          !p.sku.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      if (catFilter !== "all" && p.category !== catFilter) return false;
      if (visFilter === "visible" && !p.isVisible) return false;
      if (visFilter === "hidden" && p.isVisible) return false;
      if (priceFilter === "shown" && !p.showPrice) return false;
      if (priceFilter === "hidden" && p.showPrice) return false;
      if (stockFilter === "low" && (p.stock === 0 || p.stock > 5)) return false;
      if (stockFilter === "out" && p.stock > 0) return false;
      return true;
    });
  }, [products, query, catFilter, visFilter, priceFilter, stockFilter]);

  const selectedIds = Object.keys(rowSelection).filter((k) => rowSelection[k]);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    const deleted = await deleteProduct(pendingDelete.id);
    setPendingDelete(null);
    if (!deleted) return;
    showToast({
      title: "Product deleted",
      description: deleted.name,
      variant: "info",
      durationMs: 5000,
      action: {
        label: "Undo",
        onClick: () => {
          restoreProduct(deleted);
        },
      },
    });
  };

  const handleBulkDelete = async () => {
    const removed = await bulkDeleteProducts(selectedIds);
    setRowSelection({});
    setBulkDeleteOpen(false);
    showToast({
      title: `Deleted ${removed.length} product(s)`,
      variant: "info",
      durationMs: 5000,
      action: {
        label: "Undo",
        onClick: async () => {
          for (const item of removed) {
            await restoreProduct(item);
          }
        },
      },
    });
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(products, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "deskcraft-products.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportCsv = () => {
    const header = ["id", "sku", "name", "category", "price", "stock", "showPrice", "isVisible"];
    const rows = products.map((p) => [
      p.id,
      p.sku,
      `"${p.name.replace(/"/g, '""')}"`,
      p.category,
      p.price,
      p.stock,
      p.showPrice,
      p.isVisible,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "deskcraft-products.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Product[];
        if (!Array.isArray(parsed) || !parsed[0]?.id || !parsed[0]?.name) {
          throw new Error("Invalid product array");
        }
        await importProducts(parsed);
        showToast({
          title: `Imported ${parsed.length} products`,
          variant: "success",
        });
      } catch {
        showToast({
          title: "Invalid JSON file",
          description: "Upload a valid exported products JSON array.",
          variant: "error",
        });
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const columns: ColumnDef<Product, unknown>[] = [
    {
      id: "select",
      enableSorting: false,
      header: ({ table }) => (
        <input
          type="checkbox"
          aria-label="Select all rows"
          checked={table.getIsAllPageRowsSelected()}
          onChange={table.getToggleAllPageRowsSelectedHandler()}
          className="h-4 w-4 accent-primary cursor-pointer"
        />
      ),
      cell: ({ row }) => (
        <input
          type="checkbox"
          aria-label={`Select ${row.original.name}`}
          checked={row.getIsSelected()}
          onChange={row.getToggleSelectedHandler()}
          className="h-4 w-4 accent-primary cursor-pointer"
        />
      ),
    },
    {
      accessorKey: "name",
      header: "Product",
      cell: ({ row }) => {
        const p = row.original;
        return (
          <div className="flex items-center gap-3 min-w-[210px]">
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-border bg-background">
              <SafeImage
                src={p.images[0] || ""}
                alt={p.name}
                fill
                sizes="44px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <Link
                href={`/admin/products/${p.id}`}
                className="line-clamp-1 font-bold text-foreground hover:text-primary"
              >
                {p.name}
              </Link>
              <p className="text-[11px] text-muted">{p.sku}</p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "category",
      header: "Category",
      cell: ({ row }) => {
        const cat = categories.find((c) => c.slug === row.original.category);
        return (
          <span className="text-xs text-muted whitespace-nowrap">
            {cat?.name ?? row.original.category}
          </span>
        );
      },
    },
    {
      accessorKey: "price",
      header: "Price",
      cell: ({ row }) => (
        <InlinePriceEdit
          value={row.original.price}
          currencyLabel={settings.currencyLabel}
          onSave={async (nextPrice) => {
            await updateProduct(row.original.id, { price: nextPrice });
            showToast({
              title: "Price updated",
              description: `${row.original.name} → ${settings.currencyLabel} ${nextPrice.toLocaleString("en-PK")}`,
              variant: "success",
            });
          }}
        />
      ),
    },
    {
      accessorKey: "stock",
      header: "Stock",
      cell: ({ row }) => {
        const stock = row.original.stock;
        return (
          <Badge
            tone={stock === 0 ? "danger" : stock <= 5 ? "warning" : "mint"}
          >
            {stock}
          </Badge>
        );
      },
    },
    {
      accessorKey: "showPrice",
      header: "Price Shown",
      cell: ({ row }) => {
        const p = row.original;
        return (
          <button
            type="button"
            role="switch"
            aria-checked={p.showPrice}
            aria-label={`Toggle price visibility for ${p.name}`}
            onClick={async () => {
              await updateProduct(p.id, { showPrice: !p.showPrice });
              showToast({
                title: !p.showPrice
                  ? "Price shown on store"
                  : "Price hidden (Price on request)",
                description: p.name,
                variant: "info",
              });
            }}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
              p.showPrice ? "bg-primary" : "bg-border"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                p.showPrice ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        );
      },
    },
    {
      accessorKey: "isVisible",
      header: "Visible",
      cell: ({ row }) => {
        const p = row.original;
        return (
          <button
            type="button"
            role="switch"
            aria-checked={p.isVisible}
            aria-label={`Toggle storefront visibility for ${p.name}`}
            onClick={async () => {
              await updateProduct(p.id, { isVisible: !p.isVisible });
              showToast({
                title: !p.isVisible
                  ? "Product visible on store"
                  : "Product hidden from store",
                description: p.name,
                variant: "info",
              });
            }}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
              p.isVisible ? "bg-emerald-600" : "bg-border"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                p.isVisible ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        );
      },
    },
    {
      id: "badges",
      header: "Badges",
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1 max-w-[140px]">
          {(row.original.badges ?? []).map((b) => (
            <Badge key={b} tone="lavender">
              {b}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      accessorKey: "updatedAt",
      header: "Updated",
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-[11px] text-muted">
          {formatShortDate(row.original.updatedAt)}
        </span>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      enableSorting: false,
      cell: ({ row }) => {
        const p = row.original;
        return (
          <div className="flex items-center gap-1">
            <Link
              href={`/admin/products/${p.id}`}
              title="Edit"
              className="rounded-lg p-1.5 text-muted hover:bg-background hover:text-primary"
            >
              <Pencil className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              title="Duplicate"
              onClick={async () => {
                const copy = await duplicateProduct(p.id);
                if (copy) {
                  showToast({
                    title: "Product duplicated",
                    description: `${copy.name} (hidden draft)`,
                    variant: "success",
                  });
                }
              }}
              className="rounded-lg p-1.5 text-muted hover:bg-background hover:text-foreground cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            <Link
              href={`/product/${p.slug}`}
              target="_blank"
              title="View on store"
              className="rounded-lg p-1.5 text-muted hover:bg-background hover:text-foreground"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              title="Delete"
              onClick={() => setPendingDelete(p)}
              className="rounded-lg p-1.5 text-muted hover:bg-red-50 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      },
    },
  ];

  if (!hydrated) {
    return <div className="text-sm text-muted">Loading products...</div>;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Products ({products.length})
          </h1>
          <p className="text-xs text-muted">
            Click any price to edit inline (Enter saves, Esc cancels) or toggle
            visibility live.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={exportJson}>
            <Download className="h-3.5 w-3.5" /> JSON
          </Button>
          <Button variant="outline" size="sm" onClick={exportCsv}>
            <Download className="h-3.5 w-3.5" /> CSV
          </Button>
          <label className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-surface px-4 text-xs font-semibold text-foreground hover:bg-background cursor-pointer">
            <Upload className="h-3.5 w-3.5" />
            <span>Import JSON</span>
            <input
              type="file"
              accept="application/json"
              onChange={handleImportJson}
              className="hidden"
            />
          </label>
          <Link href="/admin/products/new">
            <Button size="sm">
              <Plus className="h-4 w-4" /> Add Product
            </Button>
          </Link>
        </div>
      </div>

      {/* Filters bar */}
      <div className="grid gap-3 rounded-2xl border border-border bg-surface p-4 shadow-soft sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name or SKU..."
            className="h-9 w-full rounded-xl border border-border bg-background pl-9 pr-3 text-xs text-foreground focus:border-primary focus:outline-none"
          />
        </div>

        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={visFilter}
          onChange={(e) =>
            setVisFilter(e.target.value as "all" | "visible" | "hidden")
          }
          className="h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground"
        >
          <option value="all">Visibility: All</option>
          <option value="visible">Visible only</option>
          <option value="hidden">Hidden only</option>
        </select>

        <select
          value={priceFilter}
          onChange={(e) =>
            setPriceFilter(e.target.value as "all" | "shown" | "hidden")
          }
          className="h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground"
        >
          <option value="all">Price State: All</option>
          <option value="shown">Price shown</option>
          <option value="hidden">Price hidden</option>
        </select>

        <select
          value={stockFilter}
          onChange={(e) =>
            setStockFilter(e.target.value as "all" | "low" | "out")
          }
          className="h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground"
        >
          <option value="all">Stock: All</option>
          <option value="low">Low stock (1–5)</option>
          <option value="out">Out of stock (0)</option>
        </select>
      </div>

      {/* Bulk action toolbar */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-primary/30 bg-pastel-lavender/40 p-3 text-xs text-[#111111]">
          <span className="font-bold px-2">
            {selectedIds.length} selected
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={async () => {
              await bulkUpdateProducts(selectedIds, (p) => ({
                ...p,
                isVisible: true,
              }));
              showToast({ title: "Selected products shown", variant: "success" });
            }}
          >
            Show Products
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={async () => {
              await bulkUpdateProducts(selectedIds, (p) => ({
                ...p,
                isVisible: false,
              }));
              showToast({ title: "Selected products hidden", variant: "info" });
            }}
          >
            Hide Products
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={async () => {
              await bulkUpdateProducts(selectedIds, (p) => ({
                ...p,
                showPrice: true,
              }));
              showToast({ title: "Prices shown", variant: "success" });
            }}
          >
            Show Prices
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={async () => {
              await bulkUpdateProducts(selectedIds, (p) => ({
                ...p,
                showPrice: false,
              }));
              showToast({ title: "Prices hidden", variant: "info" });
            }}
          >
            Hide Prices
          </Button>

          <div className="flex items-center gap-1">
            <select
              value={bulkCategory}
              onChange={(e) => setBulkCategory(e.target.value)}
              className="h-8 rounded-full border border-border bg-white px-2.5 text-xs text-[#111111]"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
            <Button
              size="sm"
              variant="outline"
              onClick={async () => {
                await bulkUpdateProducts(selectedIds, (p) => ({
                  ...p,
                  category: bulkCategory,
                }));
                showToast({ title: "Category updated", variant: "success" });
              }}
            >
              Move
            </Button>
          </div>

          <div className="flex items-center gap-1">
            <input
              type="number"
              value={bulkPct}
              onChange={(e) => setBulkPct(e.target.value)}
              aria-label="Percentage price adjustment"
              className="h-8 w-16 rounded-full border border-border bg-white px-2.5 text-xs text-[#111111]"
            />
            <Button
              size="sm"
              variant="outline"
              onClick={async () => {
                const pct = Number(bulkPct);
                if (!Number.isFinite(pct)) return;
                await bulkUpdateProducts(selectedIds, (p) => ({
                  ...p,
                  price: Math.max(0, Math.round(p.price * (1 + pct / 100))),
                }));
                showToast({
                  title: `Adjusted prices by ${pct > 0 ? "+" : ""}${pct}%`,
                  variant: "success",
                });
              }}
            >
              % Price
            </Button>
          </div>

          <Button
            size="sm"
            variant="danger"
            onClick={() => setBulkDeleteOpen(true)}
          >
            Delete Selected
          </Button>
        </div>
      )}

      <DataTable
        data={filtered}
        columns={columns}
        getRowId={(row) => row.id}
        rowSelection={rowSelection}
        onRowSelectionChange={setRowSelection}
      />

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Delete product?"
        description={`Are you sure you want to delete "${pendingDelete?.name}"? You can undo for 5 seconds afterwards.`}
        confirmLabel="Delete Product"
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />

      <ConfirmModal
        open={bulkDeleteOpen}
        title={`Delete ${selectedIds.length} products?`}
        description="Selected products will be removed from both admin and storefront (undoable for 5 seconds)."
        confirmLabel="Delete Selected"
        onConfirm={handleBulkDelete}
        onCancel={() => setBulkDeleteOpen(false)}
      />
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<div className="text-sm text-muted">Loading...</div>}>
      <ProductsManagerContent />
    </Suspense>
  );
}
