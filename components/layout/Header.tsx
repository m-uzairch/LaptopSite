"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Heart,
  Laptop,
  Menu,
  Moon,
  ShoppingBag,
  Sun,
  AlertTriangle,
} from "lucide-react";
import { useHydrated, useLiveContent, useLiveSettings } from "@/lib/api";
import { useCartStore } from "@/store/cart";
import { useSettingsStore } from "@/store/settings";
import { useWishlistStore } from "@/store/wishlist";
import { cn } from "@/lib/utils";
import { SearchBar } from "./SearchBar";
import { MobileNav } from "./MobileNav";

const NAV_LINKS = [
  { label: "Shop All", href: "/shop" },
  { label: "Stands", href: "/category/laptop-stands-risers" },
  { label: "Hubs", href: "/category/usb-c-hubs-docks" },
  { label: "Keyboards", href: "/category/keyboards-mice" },
  { label: "Chargers", href: "/category/chargers-power-banks-cables" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

/** Sticky storefront header with announcement bar, search, dark mode, wishlist, and animated cart badge. */
export function Header() {
  const hydrated = useHydrated();
  const settings = useLiveSettings();
  const content = useLiveContent();
  const darkMode = useSettingsStore((s) => s.darkMode);
  const setDarkMode = useSettingsStore((s) => s.setDarkMode);
  const items = useCartStore((s) => s.items);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const wishlistIds = useWishlistStore((s) => s.productIds);

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bounce, setBounce] = useState(false);

  const cartCount = hydrated
    ? items.reduce((sum, i) => sum + i.quantity, 0)
    : 0;
  const wishlistCount = hydrated ? wishlistIds.length : 0;
  const prevCartCount = useRef(cartCount);

  useEffect(() => {
    if (cartCount > prevCartCount.current) {
      setBounce(true);
      const t = window.setTimeout(() => setBounce(false), 450);
      prevCartCount.current = cartCount;
      return () => window.clearTimeout(t);
    }
    prevCartCount.current = cartCount;
  }, [cartCount]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", darkMode);
    }
  }, [darkMode]);

  return (
    <>
      {content.announcementEnabled && content.announcementText && (
        <div className="bg-[#111111] px-4 py-2 text-center text-xs font-medium text-white">
          <p className="mx-auto max-w-7xl truncate">{content.announcementText}</p>
        </div>
      )}

      {settings.maintenanceMode && (
        <div className="flex items-center justify-center gap-2 bg-pastel-peach px-4 py-2 text-center text-xs font-semibold text-[#111111]">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{settings.maintenanceMessage}</span>
        </div>
      )}

      <header
        className={cn(
          "sticky top-0 z-40 transition-all duration-200",
          scrolled
            ? "border-b border-border bg-surface/85 shadow-soft backdrop-blur-md"
            : "border-b border-transparent bg-background/90 backdrop-blur-xs"
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="rounded-full p-2 text-foreground hover:bg-black/5 dark:hover:bg-white/10 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link
              href="/"
              className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-foreground"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-soft">
                <Laptop className="h-5 w-5" />
              </span>
              <span>
                {settings.logoText}
                <span className="text-primary">.</span>
              </span>
            </Link>
          </div>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 lg:flex"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-muted transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <SearchBar className="hidden w-56 xl:w-64 md:block" />

            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:bg-background cursor-pointer"
            >
              {darkMode ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <Link
              href="/wishlist"
              aria-label={`Wishlist (${wishlistCount} items)`}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:bg-background"
            >
              <Heart className="h-4 w-4" />
              {wishlistCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-pastel-peach px-1 text-[10px] font-bold text-[#111111]">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <motion.button
              type="button"
              onClick={openDrawer}
              animate={bounce ? { scale: [1, 1.2, 0.94, 1] } : { scale: 1 }}
              transition={{ duration: 0.35 }}
              aria-label={`Open shopping cart (${cartCount} items)`}
              className="relative flex h-10 items-center gap-2 rounded-full bg-primary px-3.5 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-primary-hover cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white/20 px-1.5 text-xs font-bold">
                {cartCount}
              </span>
            </motion.button>
          </div>
        </div>
      </header>

      <MobileNav
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        navLinks={NAV_LINKS}
        brandName={settings.brandName}
        wishlistCount={wishlistCount}
      />
    </>
  );
}

