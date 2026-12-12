"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SEED_CONTENT, SEED_SETTINGS } from "@/data/settings";
import { StoreContent, StoreSettings } from "@/types";

type SettingsState = {
  settings: StoreSettings;
  content: StoreContent;
  darkMode: boolean;
  setSettings: (settings: StoreSettings) => void;
  setContent: (content: StoreContent) => void;
  setDarkMode: (dark: boolean) => void;
  resetSettingsAndContent: () => void;
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: SEED_SETTINGS,
      content: SEED_CONTENT,
      darkMode: false,
      setSettings: (settings) => set({ settings }),
      setContent: (content) => set({ content }),
      setDarkMode: (darkMode) => set({ darkMode }),
      resetSettingsAndContent: () =>
        set({ settings: SEED_SETTINGS, content: SEED_CONTENT }),
    }),
    {
      name: "deskcraft_settings_v1",
    }
  )
);

