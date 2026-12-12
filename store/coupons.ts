"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SEED_COUPONS } from "@/data/coupons";
import { Coupon } from "@/types";

type CouponsState = {
  coupons: Coupon[];
  setCoupons: (coupons: Coupon[]) => void;
  resetCoupons: () => void;
};

export const useCouponsStore = create<CouponsState>()(
  persist(
    (set) => ({
      coupons: SEED_COUPONS,
      setCoupons: (coupons) => set({ coupons }),
      resetCoupons: () => set({ coupons: SEED_COUPONS }),
    }),
    {
      name: "deskcraft_coupons_v1",
    }
  )
);

