"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, LogOut, Menu, Search, User } from "lucide-react";
import { AdminSession } from "@/lib/auth";

export type AdminTopbarProps = {
  session: AdminSession;
  onOpenMobileSidebar: () => void;
  onLogout: () => void;
};

/** Admin top bar with quick product search, storefront link, and profile logout menu. */
export function AdminTopbar({
  session,
  onOpenMobileSidebar,
  onLogout,
}: AdminTopbarProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    router.push(
      q ? `/admin/products?q=${encodeURIComponent(q)}` : "/admin/products"
    );
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-surface/90 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3 flex-1">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open admin menu"
          className="rounded-full p-2 text-foreground hover:bg-background lg:hidden cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>

        <form onSubmit={handleSearch} className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Jump to product by name or SKU..."
            className="h-9 w-full rounded-full border border-border bg-background pl-9 pr-3 text-xs text-foreground placeholder:text-muted focus:border-primary focus:outline-none"
          />
        </form>
      </div>

      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          <span>View store</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-9 items-center gap-2 rounded-full border border-border bg-surface px-3 text-xs font-semibold text-foreground hover:bg-background cursor-pointer"
          >
            <User className="h-3.5 w-3.5 text-primary" />
            <span className="hidden sm:inline">{session.name}</span>
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-11 z-40 w-56 rounded-2xl border border-border bg-surface p-2 shadow-soft-lg">
              <div className="border-b border-border px-3 py-2">
                <p className="text-xs font-bold text-foreground">
                  {session.name}
                </p>
                <p className="truncate text-[11px] text-muted">
                  {session.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onLogout();
                }}
                className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

