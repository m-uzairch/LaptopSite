"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  FolderTree,
  Laptop,
  LayoutDashboard,
  Package,
  Palette,
  Settings,
  ShoppingCart,
  TicketPercent,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ADMIN_LINKS = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Categories", href: "/admin/categories", icon: FolderTree },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { label: "Coupons", href: "/admin/coupons", icon: TicketPercent },
  { label: "Store Content", href: "/admin/content", icon: Palette },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export type AdminSidebarProps = {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  brandName: string;
};

/** Collapsible admin navigation sidebar with responsive mobile drawer. */
export function AdminSidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  brandName,
}: AdminSidebarProps) {
  const pathname = usePathname();

  const navBody = (isMobile: boolean) => (
    <div className="flex h-full flex-col justify-between p-3">
      <div>
        <div className="flex items-center justify-between px-2 py-2">
          <Link
            href="/admin"
            onClick={isMobile ? onCloseMobile : undefined}
            className="flex items-center gap-2.5 overflow-hidden"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
              <Laptop className="h-5 w-5" />
            </span>
            {(!collapsed || isMobile) && (
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-foreground">
                  {brandName}
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-primary">
                  Admin Panel
                </p>
              </div>
            )}
          </Link>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="rounded-full p-1.5 text-muted hover:bg-background cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden rounded-full p-1.5 text-muted hover:bg-background lg:inline-flex cursor-pointer"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        <nav aria-label="Admin navigation" className="mt-5 space-y-1">
          {ADMIN_LINKS.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname?.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={isMobile ? onCloseMobile : undefined}
                title={collapsed && !isMobile ? item.label : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary text-white shadow-soft"
                    : "text-muted hover:bg-background hover:text-foreground"
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {(!collapsed || isMobile) && (
                  <span className="truncate">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {(!collapsed || isMobile) && (
        <div className="rounded-2xl border border-border bg-background/70 p-3 text-[11px] text-muted">
          <p className="font-semibold text-foreground">Stage 1: Local Mode</p>
          <p className="mt-0.5">
            Changes sync immediately with the storefront via browser storage.
          </p>
        </div>
      )}
    </div>
  );

  return (
    <>
      <aside
        className={cn(
          "hidden shrink-0 border-r border-border bg-surface transition-all duration-200 lg:block",
          collapsed ? "w-[72px]" : "w-60"
        )}
      >
        {navBody(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
          />
          <aside className="relative z-10 w-64 border-r border-border bg-surface shadow-soft-lg">
            {navBody(true)}
          </aside>
        </div>
      )}
    </>
  );
}

