"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, ShieldCheck, X } from "lucide-react";
import { SearchBar } from "./SearchBar";

export type MobileNavProps = {
  open: boolean;
  onClose: () => void;
  navLinks: { label: string; href: string }[];
  brandName: string;
  wishlistCount: number;
};

/** Slide-over mobile navigation drawer with search and quick links. */
export function MobileNav({
  open,
  onClose,
  navLinks,
  brandName,
  wishlistCount,
}: MobileNavProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs lg:hidden"
          />
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            aria-label="Mobile navigation"
            className="fixed inset-y-0 left-0 z-50 flex w-80 max-w-[85vw] flex-col border-r border-border bg-surface p-5 shadow-soft-lg lg:hidden"
          >
            <div className="flex items-center justify-between">
              <span className="text-lg font-bold tracking-tight text-foreground">
                {brandName}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="rounded-full p-2 text-muted hover:bg-background hover:text-foreground cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4">
              <SearchBar onNavigate={onClose} />
            </div>

            <nav className="mt-6 flex flex-1 flex-col gap-1 overflow-y-auto">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={onClose}
                  className="rounded-2xl px-3.5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-background"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/wishlist"
                onClick={onClose}
                className="mt-2 flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-medium text-foreground hover:bg-background"
              >
                <span className="flex items-center gap-2">
                  <Heart className="h-4 w-4 text-primary" /> Wishlist
                </span>
                <span className="rounded-full bg-pastel-lavender px-2 py-0.5 text-xs font-semibold text-[#111111]">
                  {wishlistCount}
                </span>
              </Link>
            </nav>

            <div className="border-t border-border pt-4">
              <Link
                href="/admin"
                onClick={onClose}
                className="flex items-center gap-2 rounded-2xl bg-background px-3.5 py-2.5 text-xs font-semibold text-muted hover:text-foreground"
              >
                <ShieldCheck className="h-4 w-4 text-primary" />
                Store Admin Panel
              </Link>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

