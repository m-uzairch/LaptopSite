"use client";

import { create } from "zustand";
import { createId } from "@/lib/utils";

export type ToastVariant = "success" | "error" | "info";

export type ToastItem = {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
  action?: {
    label: string;
    onClick: () => void;
  };
};

type ToastState = {
  toasts: ToastItem[];
  show: (
    toast: Omit<ToastItem, "id"> & { durationMs?: number }
  ) => string;
  dismiss: (id: string) => void;
};

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  show: ({ durationMs = 3500, ...rest }) => {
    const id = createId("toast");
    set({ toasts: [...get().toasts, { id, ...rest }] });
    if (typeof window !== "undefined") {
      window.setTimeout(() => {
        get().dismiss(id);
      }, durationMs);
    }
    return id;
  },
  dismiss: (id) =>
    set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}));

