"use client";

import React, { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  createCoupon,
  deleteCoupon,
  updateCoupon,
  useHydrated,
  useLiveCoupons,
} from "@/lib/api";
import { useToastStore } from "@/store/toast";
import { Coupon, CouponType } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function AdminCouponsPage() {
  const hydrated = useHydrated();
  const coupons = useLiveCoupons();
  const showToast = useToastStore((s) => s.show);

  const [editing, setEditing] = useState<Coupon | null>(null);
  const [code, setCode] = useState("");
  const [type, setType] = useState<CouponType>("percentage");
  const [value, setValue] = useState("10");
  const [minOrder, setMinOrder] = useState("0");
  const [expiryDate, setExpiryDate] = useState("2027-12-31");
  const [isActive, setIsActive] = useState(true);

  const resetForm = () => {
    setEditing(null);
    setCode("");
    setType("percentage");
    setValue("10");
    setMinOrder("0");
    setExpiryDate("2027-12-31");
    setIsActive(true);
  };

  const startEdit = (c: Coupon) => {
    setEditing(c);
    setCode(c.code);
    setType(c.type);
    setValue(String(c.value));
    setMinOrder(String(c.minOrder));
    setExpiryDate(c.expiryDate);
    setIsActive(c.isActive);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    const payload = {
      code: code.trim().toUpperCase(),
      type,
      value: Math.max(1, Number(value) || 0),
      minOrder: Math.max(0, Number(minOrder) || 0),
      expiryDate,
      isActive,
    };

    if (editing) {
      await updateCoupon(editing.id, payload);
      showToast({ title: `Updated ${payload.code}`, variant: "success" });
    } else {
      await createCoupon(payload);
      showToast({ title: `Created ${payload.code}`, variant: "success" });
    }
    resetForm();
  };

  if (!hydrated) {
    return <div className="text-sm text-muted">Loading coupons...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Coupons</h1>
        <p className="text-xs text-muted">
          Cart and checkout validate promo codes directly from this list.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-soft lg:col-span-4 h-fit"
        >
          <h2 className="text-sm font-bold text-foreground">
            {editing ? `Edit ${editing.code}` : "Create Coupon"}
          </h2>
          <Input
            label="Coupon Code"
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="WINTER15"
          />
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted">
                Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as CouponType)}
                className="h-11 w-full rounded-2xl border border-border bg-surface px-3 text-xs text-foreground"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed (PKR)</option>
              </select>
            </div>
            <Input
              label={type === "percentage" ? "Percent (%)" : "Amount (Rs)"}
              type="number"
              required
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Min Order (Rs)"
              type="number"
              value={minOrder}
              onChange={(e) => setMinOrder(e.target.value)}
            />
            <Input
              label="Expiry Date"
              type="date"
              required
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
            />
          </div>
          <label className="flex items-center justify-between text-xs font-semibold cursor-pointer">
            <span>Active</span>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
          </label>
          <div className="flex gap-2">
            <Button type="submit" size="sm" className="flex-1">
              <Plus className="h-4 w-4" />
              {editing ? "Save Coupon" : "Add Coupon"}
            </Button>
            {editing && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={resetForm}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>

        <div className="space-y-3 lg:col-span-8">
          {coupons.map((c) => (
            <div
              key={c.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-4 shadow-soft"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-pastel-lavender px-2.5 py-1 text-xs font-bold text-[#111111]">
                    {c.code}
                  </span>
                  <Badge tone={c.isActive ? "mint" : "default"}>
                    {c.isActive ? "Active" : "Disabled"}
                  </Badge>
                </div>
                <p className="mt-1.5 text-xs text-muted">
                  {c.type === "percentage"
                    ? `${c.value}% off`
                    : `Rs ${c.value.toLocaleString("en-PK")} off`}{" "}
                  · Min order Rs {c.minOrder.toLocaleString("en-PK")} · Expires{" "}
                  {c.expiryDate}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await updateCoupon(c.id, { isActive: !c.isActive });
                    showToast({
                      title: `${c.code} ${!c.isActive ? "enabled" : "disabled"}`,
                      variant: "info",
                    });
                  }}
                  className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-foreground hover:bg-background cursor-pointer"
                >
                  {c.isActive ? "Disable" : "Enable"}
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(c)}
                  aria-label={`Edit ${c.code}`}
                  className="rounded-lg p-1.5 text-muted hover:bg-background hover:text-primary cursor-pointer"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteCoupon(c.id);
                    showToast({ title: `Deleted ${c.code}`, variant: "info" });
                  }}
                  aria-label={`Delete ${c.code}`}
                  className="rounded-lg p-1.5 text-muted hover:bg-red-50 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

