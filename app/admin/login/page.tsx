"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Laptop, Lock } from "lucide-react";
import {
  getAdminSession,
  getExpectedAdminCredentials,
  setAdminSession,
  verifyMockAdminLogin,
} from "@/lib/auth";
import { useToastStore } from "@/store/toast";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function AdminLoginPage() {
  const router = useRouter();
  const showToast = useToastStore((s) => s.show);
  const expected = getExpectedAdminCredentials();

  const [email, setEmail] = useState(expected.email);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (getAdminSession()) {
      router.replace("/admin");
    }
  }, [router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // MOCK: Checks credentials against NEXT_PUBLIC_ADMIN_* env values.
    if (!verifyMockAdminLogin(email, password)) {
      setError("Invalid admin email or password.");
      return;
    }

    setAdminSession(email.trim());
    showToast({
      title: "Signed in to Admin",
      description: "Welcome back, Store Owner.",
      variant: "success",
    });
    router.replace("/admin");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md rounded-card-lg border border-border bg-surface p-8 shadow-soft-lg">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-white">
            <Laptop className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-foreground">
              DeskCraft Admin
            </h1>
            <p className="text-xs text-muted">
              Sign in to manage products, prices, and orders
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Admin Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@deskcraft.pk"
          />
          <Input
            label="Password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
          />

          {error && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          <Button type="submit" className="w-full" size="lg">
            <Lock className="h-4 w-4" />
            Sign In
          </Button>
        </form>

        <div className="mt-6 rounded-2xl border border-border bg-background/70 p-3.5 text-xs text-muted">
          <p className="font-semibold text-foreground">
            Demo Credentials (.env.local)
          </p>
          <p className="mt-1">
            Email: <code>{expected.email}</code>
          </p>
          <p>
            Password: <code>{expected.password}</code>
          </p>
        </div>

        <div className="mt-5 text-center">
          <Link
            href="/"
            className="text-xs font-semibold text-primary hover:underline"
          >
            ← Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}

