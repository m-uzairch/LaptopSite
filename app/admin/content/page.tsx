"use client";

import React, { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
import { updateContent, useHydrated, useLiveContent } from "@/lib/api";
import { createId } from "@/lib/utils";
import { useToastStore } from "@/store/toast";
import { HomeSectionId, StoreContent } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const SECTION_LABELS: Record<HomeSectionId, string> = {
  hero: "Hero Banner",
  categories: "Category Grid",
  bestsellers: "Bestsellers Carousel",
  setupHotspots: "Build Your Setup Hotspots",
  features: "Feature Strip",
  newArrivals: "New Arrivals Grid",
  shopByDevice: "Shop by Device Tabs",
  testimonials: "Testimonials Marquee",
  ugcGallery: "Community Setup Gallery",
  newsletter: "Newsletter Signup",
};

export default function AdminContentPage() {
  const hydrated = useHydrated();
  const content = useLiveContent();
  const showToast = useToastStore((s) => s.show);

  const [draftOverride, setDraftOverride] = useState<StoreContent | null>(null);
  const draft = draftOverride ?? content;
  const setDraft = (next: StoreContent) => setDraftOverride(next);

  if (!hydrated) {
    return <div className="text-sm text-muted">Loading content editor...</div>;
  }

  const moveSection = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= draft.sectionOrder.length) return;
    const copy = [...draft.sectionOrder];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    setDraft({ ...draft, sectionOrder: copy });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateContent(draft);
    setDraftOverride(null);
    showToast({
      title: "Homepage & store content saved",
      description: "Live on storefront immediately.",
      variant: "success",
    });
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Store Content &amp; Sections
          </h1>
          <p className="text-xs text-muted">
            Customize announcement bar, hero copy, homepage sections, and
            testimonials.
          </p>
        </div>
        <Button type="submit" size="sm">
          <Save className="h-4 w-4" /> Save Content
        </Button>
      </div>

      {/* Announcement */}
      <section className="space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-soft">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-foreground">Announcement Bar</h2>
          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <span>Enabled</span>
            <input
              type="checkbox"
              checked={draft.announcementEnabled}
              onChange={(e) =>
                setDraft({ ...draft, announcementEnabled: e.target.checked })
              }
              className="h-4 w-4 accent-primary"
            />
          </label>
        </div>
        <Input
          label="Announcement Text"
          value={draft.announcementText}
          onChange={(e) =>
            setDraft({ ...draft, announcementText: e.target.value })
          }
        />
      </section>

      {/* Hero */}
      <section className="space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-soft">
        <h2 className="text-sm font-bold text-foreground">Hero Section</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Hero Badge"
            value={draft.heroBadge}
            onChange={(e) => setDraft({ ...draft, heroBadge: e.target.value })}
          />
          <Input
            label="Hero Image URL"
            value={draft.heroImage}
            onChange={(e) => setDraft({ ...draft, heroImage: e.target.value })}
          />
        </div>
        <Input
          label="Hero Headline"
          value={draft.heroTitle}
          onChange={(e) => setDraft({ ...draft, heroTitle: e.target.value })}
        />
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wide text-muted">
            Hero Subtitle
          </label>
          <textarea
            rows={2}
            value={draft.heroSubtitle}
            onChange={(e) =>
              setDraft({ ...draft, heroSubtitle: e.target.value })
            }
            className="w-full rounded-2xl border border-border bg-surface p-3 text-xs text-foreground"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Primary CTA Label"
            value={draft.heroPrimaryCta}
            onChange={(e) =>
              setDraft({ ...draft, heroPrimaryCta: e.target.value })
            }
          />
          <Input
            label="Secondary CTA Label"
            value={draft.heroSecondaryCta}
            onChange={(e) =>
              setDraft({ ...draft, heroSecondaryCta: e.target.value })
            }
          />
        </div>
      </section>

      {/* Sections Order & Visibility */}
      <section className="space-y-3 rounded-2xl border border-border bg-surface p-5 shadow-soft">
        <h2 className="text-sm font-bold text-foreground">
          Homepage Section Order &amp; Visibility
        </h2>
        <ul className="space-y-2">
          {draft.sectionOrder.map((secId, idx) => (
            <li
              key={secId}
              className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-4 py-2.5 text-xs"
            >
              <span className="font-semibold text-foreground">
                {SECTION_LABELS[secId]}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveSection(idx, -1)}
                  className="rounded p-1 text-muted hover:bg-surface disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === draft.sectionOrder.length - 1}
                  onClick={() => moveSection(idx, 1)}
                  className="rounded p-1 text-muted hover:bg-surface disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <input
                  type="checkbox"
                  checked={draft.enabledSections[secId]}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      enabledSections: {
                        ...draft.enabledSections,
                        [secId]: e.target.checked,
                      },
                    })
                  }
                  aria-label={`Toggle ${SECTION_LABELS[secId]}`}
                  className="h-4 w-4 accent-primary cursor-pointer"
                />
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Testimonials */}
      <section className="space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-soft">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-foreground">Testimonials</h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setDraft({
                ...draft,
                testimonials: [
                  ...draft.testimonials,
                  {
                    id: createId("test"),
                    name: "New Customer",
                    role: "Developer",
                    city: "Lahore",
                    rating: 5,
                    quote: "Awesome quality and fast COD shipping!",
                  },
                ],
              })
            }
          >
            <Plus className="h-3.5 w-3.5" /> Add Testimonial
          </Button>
        </div>

        <div className="space-y-3">
          {draft.testimonials.map((t, idx) => (
            <div
              key={t.id}
              className="grid gap-2 rounded-xl border border-border bg-background/50 p-3 sm:grid-cols-12"
            >
              <input
                value={t.name}
                onChange={(e) => {
                  const copy = [...draft.testimonials];
                  copy[idx] = { ...t, name: e.target.value };
                  setDraft({ ...draft, testimonials: copy });
                }}
                placeholder="Name"
                className="h-9 rounded-lg border border-border bg-surface px-2.5 text-xs sm:col-span-3"
              />
              <input
                value={t.city}
                onChange={(e) => {
                  const copy = [...draft.testimonials];
                  copy[idx] = { ...t, city: e.target.value };
                  setDraft({ ...draft, testimonials: copy });
                }}
                placeholder="City"
                className="h-9 rounded-lg border border-border bg-surface px-2.5 text-xs sm:col-span-2"
              />
              <input
                value={t.quote}
                onChange={(e) => {
                  const copy = [...draft.testimonials];
                  copy[idx] = { ...t, quote: e.target.value };
                  setDraft({ ...draft, testimonials: copy });
                }}
                placeholder="Quote"
                className="h-9 rounded-lg border border-border bg-surface px-2.5 text-xs sm:col-span-6"
              />
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    testimonials: draft.testimonials.filter(
                      (item) => item.id !== t.id
                    ),
                  })
                }
                className="flex h-9 items-center justify-center rounded-lg text-muted hover:text-red-600 sm:col-span-1 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <section className="space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-soft">
        <h2 className="text-sm font-bold text-foreground">Footer Text</h2>
        <Input
          label="Footer Tagline"
          value={draft.footerTagline}
          onChange={(e) =>
            setDraft({ ...draft, footerTagline: e.target.value })
          }
        />
        <Input
          label="Copyright Line"
          value={draft.footerCopyright}
          onChange={(e) =>
            setDraft({ ...draft, footerCopyright: e.target.value })
          }
        />
      </section>
    </form>
  );
}
