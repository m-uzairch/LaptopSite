"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react";
import {
  createProduct,
  updateProduct,
  useLiveCategories,
  useLiveSettings,
} from "@/lib/api";
import { getDiscountPercent } from "@/lib/format";
import { slugify } from "@/lib/utils";
import { ProductFormValues, productFormSchema } from "@/lib/validators";
import { useToastStore } from "@/store/toast";
import { Product, ProductBadge } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ProductCard } from "@/components/product/ProductCard";
import { ImageManager } from "./ImageManager";
import { ConfirmModal } from "./ConfirmModal";

const ALL_BADGES: ProductBadge[] = ["New", "Bestseller", "Sale", "Limited"];

export type ProductFormProps = {
  initialProduct?: Product;
};

/** Full product editor with Zod validation, live storefront preview, and unsaved-changes guard. */
export function ProductForm({ initialProduct }: ProductFormProps) {
  const router = useRouter();
  const categories = useLiveCategories(true);
  const settings = useLiveSettings();
  const showToast = useToastStore((s) => s.show);
  const isEdit = Boolean(initialProduct);

  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [compatInput, setCompatInput] = useState("");
  const [featureInput, setFeatureInput] = useState("");
  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);

  const defaultValues: ProductFormValues = initialProduct
    ? {
        name: initialProduct.name,
        slug: initialProduct.slug,
        sku: initialProduct.sku,
        category: initialProduct.category,
        price: initialProduct.price,
        compareAtPrice: initialProduct.compareAtPrice,
        stock: initialProduct.stock,
        shortDescription: initialProduct.shortDescription,
        description: initialProduct.description,
        showPrice: initialProduct.showPrice,
        isVisible: initialProduct.isVisible,
        featured: Boolean(initialProduct.featured),
        badges: initialProduct.badges ?? [],
        compatibility: initialProduct.compatibility,
        features: initialProduct.features,
        images: initialProduct.images,
        colors: initialProduct.colors ?? [],
        specs: Object.entries(initialProduct.specs).map(([key, value]) => ({
          key,
          value,
        })),
        seoTitle: initialProduct.seo?.title ?? "",
        seoDescription: initialProduct.seo?.description ?? "",
      }
    : {
        name: "",
        slug: "",
        sku: `DC-NEW-${Math.floor(100 + Math.random() * 900)}`,
        category: categories[0]?.slug ?? "laptop-stands-risers",
        price: 3999,
        compareAtPrice: undefined,
        stock: 15,
        shortDescription: "",
        description: "",
        showPrice: true,
        isVisible: true,
        featured: false,
        badges: ["New"],
        compatibility: ['MacBook Air 13"/15"', "Windows Laptops 13–16\""],
        features: ["Ergonomic aluminum construction"],
        images: [
          "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=900&q=80",
        ],
        colors: [{ name: "Space Gray", hex: "#4B5563" }],
        specs: [
          { key: "Material", value: "Aluminum Alloy" },
          { key: "Warranty", value: "1 Year DeskCraft Replacement" },
        ],
        seoTitle: "",
        seoDescription: "",
      };

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema) as never,
    defaultValues,
  });

  const colorFields = useFieldArray({ control, name: "colors" });
  const specFields = useFieldArray({ control, name: "specs" });

  const values = watch();

  useEffect(() => {
    if (!slugTouched && values.name) {
      setValue("slug", slugify(values.name), { shouldDirty: false });
    }
  }, [values.name, slugTouched, setValue]);

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  const previewProduct: Product = {
    id: initialProduct?.id ?? "preview",
    slug: values.slug || "preview-product",
    name: values.name || "Untitled Accessory",
    category: values.category,
    price: Number(values.price) || 0,
    compareAtPrice: values.compareAtPrice
      ? Number(values.compareAtPrice)
      : undefined,
    rating: initialProduct?.rating ?? 5,
    reviewCount: initialProduct?.reviewCount ?? 0,
    stock: Number(values.stock) || 0,
    badges: values.badges,
    colors: values.colors,
    compatibility: values.compatibility,
    shortDescription:
      values.shortDescription || "Short description preview appears here.",
    description: values.description || "",
    features: values.features,
    specs: Object.fromEntries(values.specs.map((s) => [s.key, s.value])),
    images: values.images,
    featured: values.featured,
    showPrice: values.showPrice,
    isVisible: values.isVisible,
    sku: values.sku || "DC-000",
    createdAt: initialProduct?.createdAt ?? new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const discountPct = getDiscountPercent(
    Number(values.price) || 0,
    values.compareAtPrice ? Number(values.compareAtPrice) : undefined
  );

  const onSubmit = async (data: ProductFormValues) => {
    const specsRecord: Record<string, string> = {};
    data.specs.forEach((row) => {
      if (row.key.trim() && row.value.trim()) {
        specsRecord[row.key.trim()] = row.value.trim();
      }
    });

    const payload = {
      name: data.name,
      slug: data.slug,
      sku: data.sku,
      category: data.category,
      price: data.price,
      compareAtPrice: data.compareAtPrice,
      stock: data.stock,
      shortDescription: data.shortDescription,
      description: data.description,
      showPrice: data.showPrice,
      isVisible: data.isVisible,
      featured: data.featured,
      badges: data.badges,
      compatibility: data.compatibility,
      features: data.features,
      images: data.images,
      colors: data.colors,
      specs: specsRecord,
      seo: {
        title: data.seoTitle || undefined,
        description: data.seoDescription || undefined,
      },
    };

    if (initialProduct) {
      await updateProduct(initialProduct.id, payload);
      showToast({
        title: "Product updated",
        description: `${data.name} saved and live on the store.`,
        variant: "success",
      });
    } else {
      await createProduct(payload);
      showToast({
        title: "Product created",
        description: `${data.name} added to your catalog.`,
        variant: "success",
      });
    }
    router.push("/admin/products");
  };

  const handleBack = () => {
    if (isDirty) {
      setLeaveConfirmOpen(true);
    } else {
      router.push("/admin/products");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleBack}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-foreground hover:bg-background cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {isEdit ? `Edit: ${initialProduct?.name}` : "Add New Product"}
            </h1>
            <p className="text-xs text-muted">
              Changes sync immediately to the customer storefront.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* Basics */}
          <section className="space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-soft">
            <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">
              Basics
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Product Name"
                error={errors.name?.message}
                {...register("name")}
              />
              <Input
                label="URL Slug"
                error={errors.slug?.message}
                {...register("slug", {
                  onChange: () => setSlugTouched(true),
                })}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="SKU"
                error={errors.sku?.message}
                {...register("sku")}
              />
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wide text-muted">
                  Category
                </label>
                <select
                  {...register("category")}
                  className="h-11 w-full rounded-2xl border border-border bg-surface px-4 text-sm text-foreground focus:border-primary focus:outline-none"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Input
              label="Short Description"
              error={errors.shortDescription?.message}
              {...register("shortDescription")}
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted">
                Full Description
              </label>
              <textarea
                rows={4}
                {...register("description")}
                className="w-full rounded-2xl border border-border bg-surface p-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
              />
              {errors.description && (
                <p className="text-xs font-medium text-red-600">
                  {errors.description.message}
                </p>
              )}
            </div>
          </section>

          {/* Pricing & Inventory */}
          <section className="space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-soft">
            <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">
              Pricing &amp; Inventory
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                label="Price (PKR)"
                type="number"
                error={errors.price?.message}
                {...register("price")}
              />
              <Input
                label={`Compare-at Price ${discountPct > 0 ? `(-${discountPct}%)` : ""}`}
                type="number"
                error={errors.compareAtPrice?.message}
                {...register("compareAtPrice")}
              />
              <Input
                label="Stock Quantity"
                type="number"
                error={errors.stock?.message}
                hint={
                  Number(values.stock) <= 5
                    ? "Low-stock alert active (≤ 5)"
                    : undefined
                }
                {...register("stock")}
              />
            </div>

            <div className="grid gap-3 pt-2 sm:grid-cols-3">
              <label className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-3.5 py-2.5 text-xs font-semibold cursor-pointer">
                <span>Show price on store</span>
                <input
                  type="checkbox"
                  {...register("showPrice")}
                  className="h-4 w-4 accent-primary"
                />
              </label>
              <label className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-3.5 py-2.5 text-xs font-semibold cursor-pointer">
                <span>Visible on store</span>
                <input
                  type="checkbox"
                  {...register("isVisible")}
                  className="h-4 w-4 accent-primary"
                />
              </label>
              <label className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-3.5 py-2.5 text-xs font-semibold cursor-pointer">
                <span>Featured on home</span>
                <input
                  type="checkbox"
                  {...register("featured")}
                  className="h-4 w-4 accent-primary"
                />
              </label>
            </div>

            <div className="space-y-1.5 pt-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                Badges
              </p>
              <div className="flex flex-wrap gap-2">
                {ALL_BADGES.map((badge) => {
                  const checked = values.badges.includes(badge);
                  return (
                    <button
                      key={badge}
                      type="button"
                      onClick={() => {
                        const next = checked
                          ? values.badges.filter((b) => b !== badge)
                          : [...values.badges, badge];
                        setValue("badges", next, { shouldDirty: true });
                      }}
                      className={`rounded-full px-3.5 py-1 text-xs font-semibold cursor-pointer ${
                        checked
                          ? "bg-primary text-white"
                          : "border border-border bg-background text-muted"
                      }`}
                    >
                      {badge}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Media */}
          <section className="space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-soft">
            <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">
              Media Gallery
            </h2>
            <ImageManager
              images={values.images}
              onChange={(next) =>
                setValue("images", next, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            />
            {errors.images && (
              <p className="text-xs font-medium text-red-600">
                {errors.images.message}
              </p>
            )}
          </section>

          {/* Variants & Details */}
          <section className="space-y-5 rounded-2xl border border-border bg-surface p-5 shadow-soft">
            <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">
              Variants, Features &amp; Specs
            </h2>

            {/* Colors */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Colors
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    colorFields.append({ name: "Matte Black", hex: "#18181B" })
                  }
                >
                  <Plus className="h-3.5 w-3.5" /> Add Color
                </Button>
              </div>
              <div className="space-y-2">
                {colorFields.fields.map((field, idx) => (
                  <div key={field.id} className="flex items-center gap-2">
                    <input
                      type="color"
                      {...register(`colors.${idx}.hex`)}
                      className="h-10 w-12 rounded-xl border border-border bg-surface p-1 cursor-pointer"
                    />
                    <input
                      {...register(`colors.${idx}.name`)}
                      placeholder="Color name"
                      className="h-10 flex-1 rounded-xl border border-border bg-background px-3 text-xs text-foreground"
                    />
                    <button
                      type="button"
                      onClick={() => colorFields.remove(idx)}
                      className="rounded-lg p-2 text-muted hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Compatibility Tags */}
            <div className="space-y-2 border-t border-border pt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                Compatibility Tags
              </p>
              <div className="flex gap-2">
                <input
                  value={compatInput}
                  onChange={(e) => setCompatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      const v = compatInput.trim();
                      if (v) {
                        setValue(
                          "compatibility",
                          [...values.compatibility, v],
                          { shouldDirty: true, shouldValidate: true }
                        );
                        setCompatInput("");
                      }
                    }
                  }}
                  placeholder='e.g. MacBook Pro 14" (press Enter)'
                  className="h-10 flex-1 rounded-xl border border-border bg-background px-3 text-xs text-foreground"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const v = compatInput.trim();
                    if (v) {
                      setValue("compatibility", [...values.compatibility, v], {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                      setCompatInput("");
                    }
                  }}
                >
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {values.compatibility.map((tag, idx) => (
                  <span
                    key={`${tag}-${idx}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-pastel-mint/60 px-3 py-1 text-xs font-semibold text-[#111111]"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() =>
                        setValue(
                          "compatibility",
                          values.compatibility.filter((_, i) => i !== idx),
                          { shouldDirty: true, shouldValidate: true }
                        )
                      }
                      className="font-bold cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              {errors.compatibility && (
                <p className="text-xs text-red-600">
                  {errors.compatibility.message}
                </p>
              )}
            </div>

            {/* Features list */}
            <div className="space-y-2 border-t border-border pt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                Feature Highlights
              </p>
              <div className="flex gap-2">
                <input
                  value={featureInput}
                  onChange={(e) => setFeatureInput(e.target.value)}
                  placeholder="Add key feature bullet..."
                  className="h-10 flex-1 rounded-xl border border-border bg-background px-3 text-xs text-foreground"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const v = featureInput.trim();
                    if (v) {
                      setValue("features", [...values.features, v], {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                      setFeatureInput("");
                    }
                  }}
                >
                  Add
                </Button>
              </div>
              <ul className="space-y-1.5">
                {values.features.map((feat, idx) => (
                  <li
                    key={`${feat}-${idx}`}
                    className="flex items-center justify-between gap-2 rounded-xl bg-background/70 px-3 py-2 text-xs"
                  >
                    <span>{feat}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setValue(
                          "features",
                          values.features.filter((_, i) => i !== idx),
                          { shouldDirty: true, shouldValidate: true }
                        )
                      }
                      className="text-muted hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Specs key-value */}
            <div className="space-y-2 border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Specifications (Key – Value)
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => specFields.append({ key: "", value: "" })}
                >
                  <Plus className="h-3.5 w-3.5" /> Add Spec
                </Button>
              </div>
              {specFields.fields.map((field, idx) => (
                <div key={field.id} className="flex items-center gap-2">
                  <input
                    {...register(`specs.${idx}.key`)}
                    placeholder="e.g. Weight"
                    className="h-10 w-1/3 rounded-xl border border-border bg-background px-3 text-xs text-foreground"
                  />
                  <input
                    {...register(`specs.${idx}.value`)}
                    placeholder="e.g. 420 g"
                    className="h-10 flex-1 rounded-xl border border-border bg-background px-3 text-xs text-foreground"
                  />
                  <button
                    type="button"
                    onClick={() => specFields.remove(idx)}
                    className="rounded-lg p-2 text-muted hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* SEO */}
          <section className="space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-soft">
            <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">
              SEO Metadata
            </h2>
            <Input
              label={`Meta Title (${(values.seoTitle ?? "").length}/70)`}
              maxLength={70}
              {...register("seoTitle")}
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted">
                Meta Description ({(values.seoDescription ?? "").length}/160)
              </label>
              <textarea
                rows={2}
                maxLength={160}
                {...register("seoDescription")}
                className="w-full rounded-2xl border border-border bg-surface p-3 text-xs text-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </section>
        </div>

        {/* Live Preview Column */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-soft">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-primary">
                Live Storefront Card Preview
              </p>
              <p className="text-xs text-muted">
                {!values.showPrice || settings.hideAllPrices
                  ? "Hidden-price state active: shows 'Price on request' + WhatsApp CTA."
                  : "Standard visible-price card."}
              </p>
            </div>
            <ProductCard
              product={previewProduct}
              hidePriceOverride={!values.showPrice || settings.hideAllPrices}
            />
            {!values.isVisible && (
              <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
                Hidden from storefront: customers will see 404 on its product
                page.
              </p>
            )}
          </div>
        </aside>
      </div>

      {/* Sticky Save / Cancel Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-end gap-3 border-t border-border bg-surface/95 px-6 py-3 backdrop-blur-md">
        <Button type="button" variant="outline" onClick={handleBack}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          <Save className="h-4 w-4" />
          {isEdit ? "Save Changes" : "Publish Product"}
        </Button>
      </div>

      <ConfirmModal
        open={leaveConfirmOpen}
        title="Discard unsaved changes?"
        description="You have unsaved edits on this product. Leaving now will discard them."
        confirmLabel="Discard"
        onConfirm={() => router.push("/admin/products")}
        onCancel={() => setLeaveConfirmOpen(false)}
      />
    </form>
  );
}

