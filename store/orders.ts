"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SEED_ORDERS } from "@/data/settings";
import { Order } from "@/types";

type OrdersState = {
  orders: Order[];
  setOrders: (orders: Order[]) => void;
  resetOrders: () => void;
};

export const useOrdersStore = create<OrdersState>()(
  persist(
    (set) => ({
      orders: SEED_ORDERS,
      setOrders: (orders) => set({ orders }),
      resetOrders: () => set({ orders: SEED_ORDERS }),
    }),
    {
      name: "deskcraft_orders_v1",
    }
  )
);

