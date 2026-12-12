"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useHydrated, useLiveProducts } from "@/lib/api";
import { ProductForm } from "@/components/admin/ProductForm";
import { Button } from "@/components/ui/Button";

export default function AdminEditProductPage() {
  const params = useParams<{ id: string }>();
  const hydrated = useHydrated();
  const products = useLiveProducts(true);

  if (!hydrated) {
    return <div className="text-sm text-muted">Loading product editor...</div>;
  }

  const product = products.find((p) => p.id === params.id);

  if (!product) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-8 text-center">
        <h1 className="text-lg font-bold text-foreground">Product not found</h1>
        <p className="mt-1 text-xs text-muted">
          This product may have been deleted.
        </p>
        <Link href="/admin/products" className="mt-4 inline-block">
          <Button size="sm">Back to Products</Button>
        </Link>
      </div>
    );
  }

  return <ProductForm initialProduct={product} />;
}

