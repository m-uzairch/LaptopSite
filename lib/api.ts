"use client";

import { useSyncExternalStore } from "react";
import { useCategoriesStore } from "@/store/categories";
import { useCouponsStore } from "@/store/coupons";
import { useOrdersStore } from "@/store/orders";
import { useProductsStore } from "@/store/products";
import { useReviewsStore } from "@/store/reviews";
import { useSettingsStore } from "@/store/settings";
import { createId, slugify } from "@/lib/utils";
import {
  Category,
  Coupon,
  Order,
  OrderStatus,
  Product,
  Review,
  ShopFilterParams,
  StoreContent,
  StoreSettings,
} from "@/types";

// MOCK: Stage 1 frontend-only API layer backed by persisted Zustand stores.
// In Stage 2, replace the body of each async function with fetch("/api/...") calls.

const MOCK_DELAY_MS = 40;

function delay(ms = MOCK_DELAY_MS): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ---------- PRODUCTS ----------

export async function getProducts(
  options: { includeHidden?: boolean; filters?: ShopFilterParams } = {}
): Promise<Product[]> {
  await delay();
  const { includeHidden = false, filters } = options;
  const settings = useSettingsStore.getState().settings;
  let list = [...useProductsStore.getState().products];

  if (!includeHidden) {
    list = list.filter((p) => p.isVisible);
  }

  if (filters) {
    if (filters.q) {
      const q = filters.q.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.compatibility.some((c) => c.toLowerCase().includes(q))
      );
    }

    if (filters.category && filters.category !== "all") {
      list = list.filter((p) => p.category === filters.category);
    }

    if (typeof filters.minPrice === "number") {
      list = list.filter(
        (p) =>
          !settings.hideAllPrices &&
          p.showPrice &&
          p.price >= (filters.minPrice as number)
      );
    }

    if (typeof filters.maxPrice === "number") {
      list = list.filter(
        (p) =>
          !settings.hideAllPrices &&
          p.showPrice &&
          p.price <= (filters.maxPrice as number)
      );
    }

    if (filters.color) {
      const targetColor = filters.color.toLowerCase();
      list = list.filter((p) =>
        p.colors?.some((c) => c.name.toLowerCase() === targetColor)
      );
    }

    if (filters.compatibility) {
      const targetComp = filters.compatibility.toLowerCase();
      list = list.filter((p) =>
        p.compatibility.some((c) => c.toLowerCase().includes(targetComp))
      );
    }

    if (typeof filters.minRating === "number" && filters.minRating > 0) {
      list = list.filter((p) => p.rating >= (filters.minRating as number));
    }

    if (filters.inStock) {
      list = list.filter((p) => p.stock > 0);
    }

    switch (filters.sort) {
      case "price-asc":
        list.sort((a, b) => {
          const aVisible = !settings.hideAllPrices && a.showPrice;
          const bVisible = !settings.hideAllPrices && b.showPrice;
          if (aVisible !== bVisible) return aVisible ? -1 : 1;
          return a.price - b.price;
        });
        break;
      case "price-desc":
        list.sort((a, b) => {
          const aVisible = !settings.hideAllPrices && a.showPrice;
          const bVisible = !settings.hideAllPrices && b.showPrice;
          if (aVisible !== bVisible) return aVisible ? -1 : 1;
          return b.price - a.price;
        });
        break;
      case "newest":
        list.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
      case "rating":
        list.sort((a, b) => b.rating - a.rating);
        break;
      case "featured":
      default:
        list.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
        break;
    }
  }

  return list;
}

export async function getProduct(
  slug: string,
  options: { includeHidden?: boolean } = {}
): Promise<Product | null> {
  await delay();
  const { includeHidden = false } = options;
  const product = useProductsStore
    .getState()
    .products.find((p) => p.slug === slug);
  if (!product) return null;
  if (!includeHidden && !product.isVisible) return null;
  return product;
}

export async function getProductById(id: string): Promise<Product | null> {
  await delay();
  return (
    useProductsStore.getState().products.find((p) => p.id === id) ?? null
  );
}

export type CreateProductInput = Omit<
  Product,
  "id" | "createdAt" | "updatedAt" | "rating" | "reviewCount"
> & {
  rating?: number;
  reviewCount?: number;
};

export async function createProduct(data: CreateProductInput): Promise<Product> {
  await delay();
  const now = new Date().toISOString();
  const existing = useProductsStore.getState().products;
  let uniqueSlug = data.slug || slugify(data.name);
  if (existing.some((p) => p.slug === uniqueSlug)) {
    uniqueSlug = `${uniqueSlug}-${Math.random().toString(36).slice(2, 5)}`;
  }
  const newProduct: Product = {
    ...data,
    id: createId("prod"),
    slug: uniqueSlug,
    rating: data.rating ?? 5,
    reviewCount: data.reviewCount ?? 0,
    createdAt: now,
    updatedAt: now,
  };
  useProductsStore.getState().setProducts([newProduct, ...existing]);
  return newProduct;
}

export async function updateProduct(
  id: string,
  patch: Partial<Product>
): Promise<Product | null> {
  await delay();
  const current = useProductsStore.getState().products;
  let updated: Product | null = null;
  const next = current.map((p) => {
    if (p.id !== id) return p;
    updated = {
      ...p,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    return updated;
  });
  useProductsStore.getState().setProducts(next);
  return updated;
}

export async function duplicateProduct(id: string): Promise<Product | null> {
  await delay();
  const original = useProductsStore
    .getState()
    .products.find((p) => p.id === id);
  if (!original) return null;
  const now = new Date().toISOString();
  const copy: Product = {
    ...original,
    id: createId("prod"),
    name: `${original.name} (Copy)`,
    slug: `${original.slug}-copy-${Math.random().toString(36).slice(2, 5)}`,
    sku: `${original.sku}-COPY`,
    isVisible: false,
    createdAt: now,
    updatedAt: now,
  };
  useProductsStore
    .getState()
    .setProducts([copy, ...useProductsStore.getState().products]);
  return copy;
}

export async function deleteProduct(id: string): Promise<Product | null> {
  await delay();
  const current = useProductsStore.getState().products;
  const target = current.find((p) => p.id === id) ?? null;
  if (!target) return null;
  useProductsStore.getState().setProducts(current.filter((p) => p.id !== id));
  return target;
}

export async function restoreProduct(product: Product): Promise<void> {
  await delay(10);
  const current = useProductsStore.getState().products;
  if (!current.some((p) => p.id === product.id)) {
    useProductsStore.getState().setProducts([product, ...current]);
  }
}

export async function bulkUpdateProducts(
  ids: string[],
  updater: (p: Product) => Product
): Promise<void> {
  await delay();
  const idSet = new Set(ids);
  const now = new Date().toISOString();
  const next = useProductsStore.getState().products.map((p) =>
    idSet.has(p.id) ? { ...updater(p), updatedAt: now } : p
  );
  useProductsStore.getState().setProducts(next);
}

export async function bulkDeleteProducts(ids: string[]): Promise<Product[]> {
  await delay();
  const idSet = new Set(ids);
  const current = useProductsStore.getState().products;
  const removed = current.filter((p) => idSet.has(p.id));
  useProductsStore
    .getState()
    .setProducts(current.filter((p) => !idSet.has(p.id)));
  return removed;
}

export async function importProducts(products: Product[]): Promise<void> {
  await delay();
  useProductsStore.getState().setProducts(products);
}

// ---------- CATEGORIES ----------

export async function getCategories(
  options: { includeHidden?: boolean } = {}
): Promise<Category[]> {
  await delay();
  const { includeHidden = false } = options;
  const list = [...useCategoriesStore.getState().categories].sort(
    (a, b) => a.order - b.order
  );
  return includeHidden ? list : list.filter((c) => c.isVisible);
}

export async function getCategoryBySlug(
  slug: string,
  options: { includeHidden?: boolean } = {}
): Promise<Category | null> {
  await delay();
  const cat = useCategoriesStore
    .getState()
    .categories.find((c) => c.slug === slug);
  if (!cat) return null;
  if (!options.includeHidden && !cat.isVisible) return null;
  return cat;
}

export async function createCategory(
  data: Omit<Category, "id" | "order">
): Promise<Category> {
  await delay();
  const current = useCategoriesStore.getState().categories;
  const nextOrder =
    current.length > 0 ? Math.max(...current.map((c) => c.order)) + 1 : 1;
  const cat: Category = {
    ...data,
    id: createId("cat"),
    order: nextOrder,
  };
  useCategoriesStore.getState().setCategories([...current, cat]);
  return cat;
}

export async function updateCategory(
  id: string,
  patch: Partial<Category>
): Promise<Category | null> {
  await delay();
  const current = useCategoriesStore.getState().categories;
  const existing = current.find((c) => c.id === id);
  if (!existing) return null;

  const updatedCat = { ...existing, ...patch };
  useCategoriesStore
    .getState()
    .setCategories(current.map((c) => (c.id === id ? updatedCat : c)));

  // If slug changed, update product category references cleanly
  if (patch.slug && patch.slug !== existing.slug) {
    const products = useProductsStore.getState().products;
    useProductsStore.getState().setProducts(
      products.map((p) =>
        p.category === existing.slug ? { ...p, category: patch.slug as string } : p
      )
    );
  }
  return updatedCat;
}

export async function reorderCategories(orderedIds: string[]): Promise<void> {
  await delay();
  const current = useCategoriesStore.getState().categories;
  const orderMap = new Map(orderedIds.map((id, idx) => [id, idx + 1]));
  useCategoriesStore.getState().setCategories(
    current
      .map((c) => ({ ...c, order: orderMap.get(c.id) ?? c.order }))
      .sort((a, b) => a.order - b.order)
  );
}

export async function deleteCategory(
  id: string,
  reassignToSlug?: string
): Promise<{ ok: boolean; error?: string }> {
  await delay();
  const current = useCategoriesStore.getState().categories;
  const target = current.find((c) => c.id === id);
  if (!target) return { ok: false, error: "Category not found." };

  const products = useProductsStore.getState().products;
  const attached = products.filter((p) => p.category === target.slug);

  if (attached.length > 0 && !reassignToSlug) {
    return {
      ok: false,
      error: `${attached.length} product(s) still belong to this category. Move them first.`,
    };
  }

  if (attached.length > 0 && reassignToSlug) {
    useProductsStore.getState().setProducts(
      products.map((p) =>
        p.category === target.slug ? { ...p, category: reassignToSlug } : p
      )
    );
  }

  useCategoriesStore
    .getState()
    .setCategories(current.filter((c) => c.id !== id));
  return { ok: true };
}

// ---------- REVIEWS ----------

export async function getProductReviews(productId: string): Promise<Review[]> {
  await delay();
  return useReviewsStore
    .getState()
    .reviews.filter((r) => r.productId === productId)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export async function addProductReview(
  input: Omit<Review, "id" | "createdAt" | "verified">
): Promise<Review> {
  await delay();
  const review: Review = {
    ...input,
    id: createId("rev"),
    verified: true,
    createdAt: new Date().toISOString(),
  };
  const nextReviews = [review, ...useReviewsStore.getState().reviews];
  useReviewsStore.getState().setReviews(nextReviews);

  // Recalculate product rating & review count
  const prodReviews = nextReviews.filter((r) => r.productId === input.productId);
  const avg =
    prodReviews.reduce((acc, r) => acc + r.rating, 0) / prodReviews.length;
  await updateProduct(input.productId, {
    rating: Number(avg.toFixed(1)),
    reviewCount: prodReviews.length,
  });

  return review;
}

// ---------- COUPONS ----------

export async function getCoupons(): Promise<Coupon[]> {
  await delay();
  return [...useCouponsStore.getState().coupons];
}

export async function validateCoupon(
  code: string,
  subtotal: number
): Promise<{
  valid: boolean;
  coupon?: Coupon;
  discount: number;
  message: string;
}> {
  await delay(20);
  const clean = code.trim().toUpperCase();
  if (!clean) {
    return { valid: false, discount: 0, message: "Enter a coupon code." };
  }
  const coupon = useCouponsStore
    .getState()
    .coupons.find((c) => c.code.toUpperCase() === clean);
  if (!coupon) {
    return { valid: false, discount: 0, message: "Invalid coupon code." };
  }
  if (!coupon.isActive) {
    return {
      valid: false,
      discount: 0,
      message: "This coupon is currently inactive.",
    };
  }
  const today = new Date().toISOString().slice(0, 10);
  if (coupon.expiryDate < today) {
    return { valid: false, discount: 0, message: "This coupon has expired." };
  }
  if (subtotal < coupon.minOrder) {
    return {
      valid: false,
      discount: 0,
      message: `Minimum order of Rs ${coupon.minOrder.toLocaleString("en-PK")} required.`,
    };
  }
  const discount =
    coupon.type === "percentage"
      ? Math.round((subtotal * coupon.value) / 100)
      : Math.min(coupon.value, subtotal);
  return {
    valid: true,
    coupon,
    discount,
    message:
      coupon.type === "percentage"
        ? `${coupon.code} applied (${coupon.value}% off)`
        : `${coupon.code} applied (Rs ${coupon.value.toLocaleString("en-PK")} off)`,
  };
}

export async function createCoupon(
  data: Omit<Coupon, "id">
): Promise<Coupon> {
  await delay();
  const coupon: Coupon = {
    ...data,
    id: createId("coup"),
    code: data.code.trim().toUpperCase(),
  };
  useCouponsStore
    .getState()
    .setCoupons([coupon, ...useCouponsStore.getState().coupons]);
  return coupon;
}

export async function updateCoupon(
  id: string,
  patch: Partial<Coupon>
): Promise<Coupon | null> {
  await delay();
  let updated: Coupon | null = null;
  const next = useCouponsStore.getState().coupons.map((c) => {
    if (c.id !== id) return c;
    updated = {
      ...c,
      ...patch,
      code: (patch.code ?? c.code).trim().toUpperCase(),
    };
    return updated;
  });
  useCouponsStore.getState().setCoupons(next);
  return updated;
}

export async function deleteCoupon(id: string): Promise<void> {
  await delay();
  useCouponsStore
    .getState()
    .setCoupons(useCouponsStore.getState().coupons.filter((c) => c.id !== id));
}

// ---------- ORDERS ----------

export async function getOrders(): Promise<Order[]> {
  await delay();
  return [...useOrdersStore.getState().orders].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function getOrderById(id: string): Promise<Order | null> {
  await delay();
  return useOrdersStore.getState().orders.find((o) => o.id === id) ?? null;
}

export type CreateOrderInput = Omit<Order, "id" | "status" | "createdAt">;

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  await delay();
  const numericSuffix = Math.floor(100000 + Math.random() * 900000);
  const order: Order = {
    ...input,
    id: `DC-${numericSuffix}`,
    status: "Pending",
    createdAt: new Date().toISOString(),
  };
  useOrdersStore
    .getState()
    .setOrders([order, ...useOrdersStore.getState().orders]);

  // Decrement stock for ordered items
  const currentProducts = useProductsStore.getState().products;
  const updatedProducts = currentProducts.map((p) => {
    const orderedQty = input.items
      .filter((i) => i.productId === p.id)
      .reduce((sum, i) => sum + i.quantity, 0);
    if (orderedQty <= 0) return p;
    return {
      ...p,
      stock: Math.max(0, p.stock - orderedQty),
      updatedAt: new Date().toISOString(),
    };
  });
  useProductsStore.getState().setProducts(updatedProducts);

  return order;
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<Order | null> {
  await delay();
  let updated: Order | null = null;
  const next = useOrdersStore.getState().orders.map((o) => {
    if (o.id !== id) return o;
    updated = { ...o, status };
    return updated;
  });
  useOrdersStore.getState().setOrders(next);
  return updated;
}

// ---------- SETTINGS & CONTENT ----------

export async function getSettings(): Promise<StoreSettings> {
  await delay(10);
  return useSettingsStore.getState().settings;
}

export async function updateSettings(
  patch: Partial<StoreSettings>
): Promise<StoreSettings> {
  await delay();
  const next = { ...useSettingsStore.getState().settings, ...patch };
  useSettingsStore.getState().setSettings(next);
  return next;
}

export async function getContent(): Promise<StoreContent> {
  await delay(10);
  return useSettingsStore.getState().content;
}

export async function updateContent(
  patch: Partial<StoreContent>
): Promise<StoreContent> {
  await delay();
  const next = { ...useSettingsStore.getState().content, ...patch };
  useSettingsStore.getState().setContent(next);
  return next;
}

export async function resetDemoData(): Promise<void> {
  await delay();
  useProductsStore.getState().resetProducts();
  useCategoriesStore.getState().resetCategories();
  useReviewsStore.getState().resetReviews();
  useOrdersStore.getState().resetOrders();
  useCouponsStore.getState().resetCoupons();
  useSettingsStore.getState().resetSettingsAndContent();
}

// ---------- REACTIVE CLIENT HOOKS (via lib/api.ts boundary) ----------

const emptySubscribe = () => () => {};

export function useHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export function useLiveProducts(includeHidden = false): Product[] {
  const products = useProductsStore((s) => s.products);
  return includeHidden ? products : products.filter((p) => p.isVisible);
}

export function useLiveCategories(includeHidden = false): Category[] {
  const categories = useCategoriesStore((s) => s.categories);
  const sorted = [...categories].sort((a, b) => a.order - b.order);
  return includeHidden ? sorted : sorted.filter((c) => c.isVisible);
}

export function useLiveSettings(): StoreSettings {
  return useSettingsStore((s) => s.settings);
}

export function useLiveContent(): StoreContent {
  return useSettingsStore((s) => s.content);
}

export function useLiveOrders(): Order[] {
  const orders = useOrdersStore((s) => s.orders);
  return [...orders].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function useLiveCoupons(): Coupon[] {
  return useCouponsStore((s) => s.coupons);
}

export function useLiveReviews(productId?: string): Review[] {
  const reviews = useReviewsStore((s) => s.reviews);
  const filtered = productId
    ? reviews.filter((r) => r.productId === productId)
    : reviews;
  return [...filtered].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}
