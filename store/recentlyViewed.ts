"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type RecentlyViewedState = {
  productIds: string[];
  push: (productId: string) => void;
};

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set, get) => ({
      productIds: [],
      push: (productId) => {
        const filtered = get().productIds.filter((id) => id !== productId);
        set({ productIds: [productId, ...filtered].slice(0, 8) });
      },
    }),
    {
      name: "deskcraft_recently_viewed_v1",
    }
  )
);

