"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SEED_REVIEWS } from "@/data/reviews";
import { Review } from "@/types";

type ReviewsState = {
  reviews: Review[];
  setReviews: (reviews: Review[]) => void;
  resetReviews: () => void;
};

export const useReviewsStore = create<ReviewsState>()(
  persist(
    (set) => ({
      reviews: SEED_REVIEWS,
      setReviews: (reviews) => set({ reviews }),
      resetReviews: () => set({ reviews: SEED_REVIEWS }),
    }),
    {
      name: "deskcraft_reviews_v1",
    }
  )
);

