"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useHydrated, useLiveSettings } from "@/lib/api";
import {
  clearAdminSession,
  getAdminSession,
} from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/Sidebar";
import { AdminTopbar } from "@/components/admin/Topbar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const hydrated = useHydrated();
  const settings = useLiveSettings();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLoginPage = pathname === "/admin/login";
  const session = hydrated ? getAdminSession() : null;

  useEffect(() => {
    // MOCK: Client-side route guard checking localStorage session flag.
    if (hydrated && !session && !isLoginPage) {
      router.replace("/admin/login");
    }
  }, [hydrated, session, isLoginPage, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (!hydrated || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted">
        Checking admin session...
      </div>
    );
  }

  const handleLogout = () => {
    clearAdminSession();
    router.replace("/admin/login");
  };

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((v) => !v)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        brandName={settings.brandName}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopbar
          session={session}
          onOpenMobileSidebar={() => setMobileOpen(true)}
          onLogout={handleLogout}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
