"use client";

import React, { useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import {
  resetDemoData,
  updateSettings,
  useHydrated,
  useLiveSettings,
} from "@/lib/api";
import { useToastStore } from "@/store/toast";
import { StoreSettings } from "@/types";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function AdminSettingsPage() {
  const hydrated = useHydrated();
  const settings = useLiveSettings();
  const showToast = useToastStore((s) => s.show);

  const [draftOverride, setDraftOverride] = useState<StoreSettings | null>(
    null
  );
  const draft = draftOverride ?? settings;
  const setDraft = (next: StoreSettings) => setDraftOverride(next);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  if (!hydrated) {
    return <div className="text-sm text-muted">Loading settings...</div>;
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSettings(draft);
    setDraftOverride(null);
    showToast({
      title: "Settings saved",
      description: "Storefront updated immediately.",
      variant: "success",
    });
  };

  const handleResetDemo = async () => {
    await resetDemoData();
    setDraftOverride(null);
    setResetConfirmOpen(false);
    showToast({
      title: "Demo data restored",
      description: "Products, categories, orders, coupons, and settings reset.",
      variant: "info",
    });
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Store Settings</h1>
          <p className="text-xs text-muted">
            Configure brand identity, PKR shipping rules, global price visibility,
            and demo reset.
          </p>
        </div>
        <Button type="submit" size="sm">
          <Save className="h-4 w-4" /> Save Settings
        </Button>
      </div>

      <section className="space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-soft">
        <h2 className="text-sm font-bold text-foreground">Brand &amp; Contact</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Brand Name"
            value={draft.brandName}
            onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
          />
          <Input
            label="Logo Text"
            value={draft.logoText}
            onChange={(e) => setDraft({ ...draft, logoText: e.target.value })}
          />
          <Input
            label="Contact Email"
            type="email"
            value={draft.contactEmail}
            onChange={(e) =>
              setDraft({ ...draft, contactEmail: e.target.value })
            }
          />
          <Input
            label="WhatsApp Number"
            value={draft.whatsappNumber}
            onChange={(e) =>
              setDraft({ ...draft, whatsappNumber: e.target.value })
            }
          />
          <Input
            label="Instagram Handle"
            value={draft.instagramHandle}
            onChange={(e) =>
              setDraft({ ...draft, instagramHandle: e.target.value })
            }
          />
          <Input
            label="Tagline"
            value={draft.tagline}
            onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
          />
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-soft">
        <h2 className="text-sm font-bold text-foreground">
          Currency &amp; Delivery Rules
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            label="Currency Label"
            value={draft.currencyLabel}
            onChange={(e) =>
              setDraft({ ...draft, currencyLabel: e.target.value })
            }
          />
          <Input
            label="Free Delivery Threshold"
            type="number"
            value={draft.freeDeliveryThreshold}
            onChange={(e) =>
              setDraft({
                ...draft,
                freeDeliveryThreshold: Number(e.target.value) || 0,
              })
            }
          />
          <Input
            label="Flat Delivery Fee"
            type="number"
            value={draft.deliveryFee}
            onChange={(e) =>
              setDraft({ ...draft, deliveryFee: Number(e.target.value) || 0 })
            }
          />
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-soft">
        <h2 className="text-sm font-bold text-foreground">
          Storefront Visibility &amp; Banners
        </h2>

        <label className="flex items-center justify-between rounded-2xl border border-border bg-background/60 p-4 cursor-pointer">
          <div>
            <p className="text-sm font-bold text-foreground">
              Global &ldquo;Hide all prices&rdquo; mode
            </p>
            <p className="text-xs text-muted">
              Replaces every price with &ldquo;Price on request&rdquo;, swaps
              cart CTAs to WhatsApp, and blocks cart additions store-wide.
            </p>
          </div>
          <input
            type="checkbox"
            checked={draft.hideAllPrices}
            onChange={(e) =>
              setDraft({ ...draft, hideAllPrices: e.target.checked })
            }
            className="h-5 w-5 accent-primary"
          />
        </label>

        <div className="space-y-3 rounded-2xl border border-border bg-background/60 p-4">
          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <p className="text-sm font-bold text-foreground">
                Maintenance Banner
              </p>
              <p className="text-xs text-muted">
                Shows a top notice bar across all storefront pages.
              </p>
            </div>
            <input
              type="checkbox"
              checked={draft.maintenanceMode}
              onChange={(e) =>
                setDraft({ ...draft, maintenanceMode: e.target.checked })
              }
              className="h-5 w-5 accent-primary"
            />
          </label>
          <Input
            label="Maintenance Banner Message"
            value={draft.maintenanceMessage}
            onChange={(e) =>
              setDraft({ ...draft, maintenanceMessage: e.target.value })
            }
          />
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-red-200 bg-red-50/60 p-5 dark:border-red-900/50 dark:bg-red-950/20">
        <h2 className="text-sm font-bold text-red-700 dark:text-red-300">
          Danger Zone
        </h2>
        <p className="text-xs text-muted">
          Restore all products, categories, orders, coupons, content, and
          settings back to the initial seed dataset.
        </p>
        <Button
          type="button"
          variant="danger"
          size="sm"
          onClick={() => setResetConfirmOpen(true)}
        >
          <RotateCcw className="h-4 w-4" />
          Reset Demo Data
        </Button>
      </section>

      <ConfirmModal
        open={resetConfirmOpen}
        title="Reset all demo data?"
        description="This will overwrite any custom products, price changes, orders, and settings with the original seed data."
        confirmLabel="Yes, Reset Data"
        onConfirm={handleResetDemo}
        onCancel={() => setResetConfirmOpen(false)}
      />
    </form>
  );
}
