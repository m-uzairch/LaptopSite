"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageCircle, Plus, ShoppingBag } from "lucide-react";
import { useLiveProducts, useLiveSettings } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { buildWhatsAppUrl, isProductPriceVisible } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { useToastStore } from "@/store/toast";
import { SafeImage } from "@/components/ui/SafeImage";
import { Button } from "@/components/ui/Button";

type HotspotSpot = {
  id: string;
  label: string;
  productSlug: string;
  xPercent: number;
  yPercent: number;
};

const HOTSPOTS: HotspotSpot[] = [
  {
    id: "hs_stand",
    label: "Aluminum Stand",
    productSlug: "aerolift-pro-swivel-aluminum-stand",
    xPercent: 32,
    yPercent: 46,
  },
  {
    id: "hs_hub",
    label: "9-in-1 USB-C Hub",
    productSlug: "linkdock-9-in-1-4k60hz-usb-c-hub",
    xPercent: 52,
    yPercent: 62,
  },
  {
    id: "hs_kb",
    label: "Mechanical Keyboard",
    productSlug: "keyflow-75-low-profile-mechanical-keyboard",
    xPercent: 44,
    yPercent: 74,
  },
  {
    id: "hs_mouse",
    label: "Silent Wireless Mouse",
    productSlug: "glidepro-ergo-silent-wireless-mouse",
    xPercent: 68,
    yPercent: 73,
  },
  {
    id: "hs_mat",
    label: "Wool Felt Desk Mat",
    productSlug: "nordic-merino-wool-felt-desk-mat",
    xPercent: 26,
    yPercent: 78,
  },
];

/** Interactive desk scene with clickable hotspots revealing gear and add-to-cart CTA. */
export function SetupHotspots() {
  const products = useLiveProducts(false);
  const settings = useLiveSettings();
  const addItem = useCartStore((s) => s.addItem);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const showToast = useToastStore((s) => s.show);

  const [activeId, setActiveId] = useState<string>(HOTSPOTS[0].id);

  const activeSpot = HOTSPOTS.find((h) => h.id === activeId) ?? HOTSPOTS[0];
  const selectedProduct =
    products.find((p) => p.slug === activeSpot.productSlug) ?? products[0];

  if (!selectedProduct) return null;

  const showPrice = isProductPriceVisible(
    selectedProduct.showPrice,
    settings.hideAllPrices
  );

  const handleAdd = () => {
    const res = addItem(
      selectedProduct.id,
      1,
      selectedProduct.colors?.[0]?.name
    );
    if (!res.ok) {
      showToast({
        title: "Cannot add item",
        description: res.reason,
        variant: "error",
      });
      return;
    }
    showToast({
      title: "Added to cart",
      description: selectedProduct.name,
      variant: "success",
    });
    openDrawer();
  };

  return (
    <section
      id="build-setup"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
    >
      <div className="rounded-card-lg border border-border bg-surface p-6 shadow-soft sm:p-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-block rounded-full bg-pastel-lavender px-3 py-1 text-xs font-semibold text-[#111111]">
              Interactive Workspace
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Build Your Setup
            </h2>
            <p className="mt-1 text-sm text-muted">
              Tap any hotspot on the desk to inspect the accessory and add it
              straight to your cart.
            </p>
          </div>
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="relative aspect-[16/10] overflow-hidden rounded-card border border-border bg-background lg:col-span-7">
            <SafeImage
              src="https://images.unsplash.com/photo-1593062096033-9a26b09da705?auto=format&fit=crop&w=1200&q=80"
              alt="Interactive ergonomic laptop desk setup"
              fill
              sizes="(max-width: 1024px) 100vw, 720px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-black/15" />

            {HOTSPOTS.map((spot) => {
              const isActive = spot.id === activeId;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setActiveId(spot.id)}
                  aria-label={`Inspect ${spot.label}`}
                  style={{
                    left: `${spot.xPercent}%`,
                    top: `${spot.yPercent}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white shadow-soft-lg transition-all cursor-pointer ${
                    isActive
                      ? "scale-125 bg-primary text-white"
                      : "bg-surface/95 text-foreground hover:scale-110"
                  }`}
                >
                  <Plus
                    className={`h-4 w-4 transition-transform ${
                      isActive ? "rotate-45" : ""
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="space-y-4 lg:col-span-5">
            <div className="flex flex-wrap gap-2">
              {HOTSPOTS.map((spot) => (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setActiveId(spot.id)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    spot.id === activeId
                      ? "bg-primary text-white"
                      : "border border-border bg-background text-muted hover:text-foreground"
                  }`}
                >
                  {spot.label}
                </button>
              ))}
            </div>

            <div className="rounded-card border border-border bg-background/60 p-5">
              <div className="flex gap-4">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-surface">
                  <SafeImage
                    src={selectedProduct.images[0] || ""}
                    alt={selectedProduct.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/product/${selectedProduct.slug}`}
                    className="text-base font-bold text-foreground hover:text-primary"
                  >
                    {selectedProduct.name}
                  </Link>
                  <p className="mt-1 line-clamp-2 text-xs text-muted">
                    {selectedProduct.shortDescription}
                  </p>
                  <p className="mt-2 text-lg font-bold text-primary">
                    {showPrice
                      ? formatPrice(
                          selectedProduct.price,
                          settings.currencyLabel
                        )
                      : "Price on request"}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                {showPrice ? (
                  <Button onClick={handleAdd} className="flex-1">
                    <ShoppingBag className="h-4 w-4" />
                    Add to Cart
                  </Button>
                ) : (
                  <a
                    href={buildWhatsAppUrl(
                      settings.whatsappNumber,
                      `Hi ${settings.brandName}, please share the price for "${selectedProduct.name}".`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 text-sm font-semibold text-white"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Ask on WhatsApp
                  </a>
                )}
                <Link href={`/product/${selectedProduct.slug}`}>
                  <Button variant="outline">Details</Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

