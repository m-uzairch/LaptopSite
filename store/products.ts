"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SEED_PRODUCTS } from "@/data/products";
import { Product } from "@/types";

type ProductsState = {
  products: Product[];
  setProducts: (products: Product[]) => void;
  resetProducts: () => void;
};

export const useProductsStore = create<ProductsState>()(
  persist(
    (set) => ({
      products: SEED_PRODUCTS,
      setProducts: (products) => set({ products }),
      resetProducts: () => set({ products: SEED_PRODUCTS }),
    }),
    {
      name: "deskcraft_products_v1",
    }
  )
);

