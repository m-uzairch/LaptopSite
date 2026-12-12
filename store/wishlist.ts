"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type WishlistState = {
  productIds: string[];
  toggle: (productId: string) => boolean; // returns true if now wishlisted
  remove: (productId: string) => void;
  clear: () => void;
};

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      productIds: [],
      toggle: (productId) => {
        const exists = get().productIds.includes(productId);
        if (exists) {
          set({
            productIds: get().productIds.filter((id) => id !== productId),
          });
          return false;
        }
        set({ productIds: [...get().productIds, productId] });
        return true;
      },
      remove: (productId) =>
        set({
          productIds: get().productIds.filter((id) => id !== productId),
        }),
      clear: () => set({ productIds: [] }),
    }),
    {
      name: "deskcraft_wishlist_v1",
    }
  )
);

