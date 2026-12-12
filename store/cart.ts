"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CartItem } from "@/types";
import { useProductsStore } from "./products";
import { useSettingsStore } from "./settings";

type AddToCartResult = {
  ok: boolean;
  reason?: string;
};

type CartState = {
  items: CartItem[];
  appliedCouponCode: string | null;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (
    productId: string,
    quantity?: number,
    selectedColor?: string
  ) => AddToCartResult;
  updateQuantity: (
    productId: string,
    quantity: number,
    selectedColor?: string
  ) => void;
  removeItem: (productId: string, selectedColor?: string) => void;
  applyCouponCode: (code: string | null) => void;
  clearCart: () => void;
};

function matchesItem(
  item: CartItem,
  productId: string,
  selectedColor?: string
): boolean {
  return (
    item.productId === productId &&
    (item.selectedColor || "") === (selectedColor || "")
  );
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      appliedCouponCode: null,
      isDrawerOpen: false,
      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
      addItem: (productId, quantity = 1, selectedColor) => {
        const products = useProductsStore.getState().products;
        const hideAllPrices =
          useSettingsStore.getState().settings.hideAllPrices;
        const product = products.find((p) => p.id === productId);

        if (!product || !product.isVisible) {
          return { ok: false, reason: "This product is currently unavailable." };
        }
        if (hideAllPrices || !product.showPrice) {
          return {
            ok: false,
            reason:
              "Price is on request for this item. Please ask on WhatsApp.",
          };
        }
        if (product.stock <= 0) {
          return { ok: false, reason: "This product is out of stock." };
        }

        const safeQty = Math.max(1, Math.min(quantity, product.stock));
        const existing = get().items.find((i) =>
          matchesItem(i, productId, selectedColor)
        );

        if (existing) {
          const nextQty = Math.min(existing.quantity + safeQty, product.stock);
          set({
            items: get().items.map((i) =>
              matchesItem(i, productId, selectedColor)
                ? { ...i, quantity: nextQty }
                : i
            ),
          });
        } else {
          set({
            items: [
              ...get().items,
              {
                productId,
                quantity: safeQty,
                selectedColor,
              },
            ],
          });
        }

        return { ok: true };
      },
      updateQuantity: (productId, quantity, selectedColor) => {
        if (quantity <= 0) {
          set({
            items: get().items.filter(
              (i) => !matchesItem(i, productId, selectedColor)
            ),
          });
          return;
        }
        const product = useProductsStore
          .getState()
          .products.find((p) => p.id === productId);
        const maxStock = product ? Math.max(1, product.stock) : 99;
        const clamped = Math.min(quantity, maxStock);
        set({
          items: get().items.map((i) =>
            matchesItem(i, productId, selectedColor)
              ? { ...i, quantity: clamped }
              : i
          ),
        });
      },
      removeItem: (productId, selectedColor) =>
        set({
          items: get().items.filter(
            (i) => !matchesItem(i, productId, selectedColor)
          ),
        }),
      applyCouponCode: (code) =>
        set({ appliedCouponCode: code ? code.trim().toUpperCase() : null }),
      clearCart: () => set({ items: [], appliedCouponCode: null }),
    }),
    {
      name: "deskcraft_cart_v1",
      partialize: (state) => ({
        items: state.items,
        appliedCouponCode: state.appliedCouponCode,
      }),
    }
  )
);

