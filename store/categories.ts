"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SEED_CATEGORIES } from "@/data/categories";
import { Category } from "@/types";

type CategoriesState = {
  categories: Category[];
  setCategories: (categories: Category[]) => void;
  resetCategories: () => void;
};

export const useCategoriesStore = create<CategoriesState>()(
  persist(
    (set) => ({
      categories: SEED_CATEGORIES,
      setCategories: (categories) => set({ categories }),
      resetCategories: () => set({ categories: SEED_CATEGORIES }),
    }),
    {
      name: "deskcraft_categories_v1",
    }
  )
);

