"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  Banknote,
  Camera,
  RefreshCw,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import {
  useLiveContent,
  useLiveProducts,
  useLiveSettings,
} from "@/lib/api";
import { HomeSectionId, Product } from "@/types";
import { Carousel } from "@/components/ui/Carousel";
import { Marquee } from "@/components/ui/Marquee";
import { SafeImage } from "@/components/ui/SafeImage";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGrid } from "@/components/product/ProductGrid";
import { QuickViewModal } from "@/components/product/QuickViewModal";
import { Hero } from "./Hero";
import { CategoryGrid } from "./CategoryGrid";
import { SetupHotspots } from "./SetupHotspots";
import { Newsletter } from "./Newsletter";

type DeviceTab = "macbook" | "windows" | "gaming";

const UGC_PHOTOS = [
  {
    id: "ugc_1",
    handle: "@hamza.codes",
    city: "Lahore",
    image:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "ugc_2",
    handle: "@ayesha.designs",
    city: "Karachi",
    image:
      "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "ugc_3",
    handle: "@usman.builds",
    city: "Islamabad",
    image:
      "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "ugc_4",
    handle: "@bilal.renders",
    city: "Faisalabad",
    image:
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=700&q=80",
  },
];

/** Renders all homepage sections dynamically in the admin-configured order and visibility. */
export function HomeSections() {
  const products = useLiveProducts(false);
  const content = useLiveContent();
  const settings = useLiveSettings();
  const prefersReduced = useReducedMotion();

  const [deviceTab, setDeviceTab] = useState<DeviceTab>("macbook");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null
  );

  const bestsellers = products.filter(
    (p) => p.badges?.includes("Bestseller") || p.featured
  );
  const newArrivals = [...products]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 8);

  const deviceFiltered = products
    .filter((p) => {
      const comps = p.compatibility.join(" ").toLowerCase();
      if (deviceTab === "macbook") return comps.includes("macbook");
      if (deviceTab === "windows") return comps.includes("windows");
      return comps.includes("gaming");
    })
    .slice(0, 4);

  const renderSection = (id: HomeSectionId) => {
    if (!content.enabledSections[id]) return null;

    switch (id) {
      case "hero":
        return <Hero key="hero" />;

      case "categories":
        return <CategoryGrid key="categories" />;

      case "bestsellers":
        return (
          <section
            key="bestsellers"
            className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
          >
            <Carousel
              title="Bestsellers"
              subtitle="Most-loved laptop upgrades across Pakistan."
            >
              {bestsellers.map((product) => (
                <div
                  key={product.id}
                  className="w-[270px] shrink-0 snap-start sm:w-[290px]"
                >
                  <ProductCard
                    product={product}
                    onQuickView={(p) => setQuickViewProduct(p)}
                  />
                </div>
              ))}
            </Carousel>
          </section>
        );

      case "setupHotspots":
        return <SetupHotspots key="setupHotspots" />;

      case "features":
        return (
          <section
            key="features"
            className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: Truck,
                  title: "Fast Nationwide Delivery",
                  desc: `Free over Rs ${settings.freeDeliveryThreshold.toLocaleString("en-PK")}`,
                  tone: "bg-pastel-sky/45",
                },
                {
                  icon: ShieldCheck,
                  title: "1-Year Warranty",
                  desc: "Hassle-free replacement guarantee",
                  tone: "bg-pastel-mint/45",
                },
                {
                  icon: RefreshCw,
                  title: "7-Day Easy Returns",
                  desc: "Unopened & defective item swap",
                  tone: "bg-pastel-lavender/45",
                },
                {
                  icon: Banknote,
                  title: "Secure Cash on Delivery",
                  desc: "Inspect parcel & pay at your door",
                  tone: "bg-pastel-peach/45",
                },
              ].map((feat) => (
                <div
                  key={feat.title}
                  className={`flex items-center gap-4 rounded-card border border-border p-5 ${feat.tone}`}
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-[#111111] shadow-soft">
                    <feat.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div className="text-[#111111]">
                    <p className="text-sm font-bold">{feat.title}</p>
                    <p className="text-xs opacity-75">{feat.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      case "newArrivals":
        return (
          <motion.section
            key="newArrivals"
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4 }}
            className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
          >
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  New Arrivals
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Fresh accessories tuned for modern laptops.
                </p>
              </div>
              <Link
                href="/shop?sort=newest"
                className="text-sm font-semibold text-primary hover:underline"
              >
                Explore all new gear →
              </Link>
            </div>
            <ProductGrid products={newArrivals} columns={4} />
          </motion.section>
        );

      case "shopByDevice":
        return (
          <section
            key="shopByDevice"
            className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
          >
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Shop by Device
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Curated compatibility for your exact machine.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Filter by laptop type"
                className="inline-flex rounded-full border border-border bg-surface p-1 shadow-soft"
              >
                {(
                  [
                    { id: "macbook", label: "MacBook" },
                    { id: "windows", label: "Windows Laptops" },
                    { id: "gaming", label: "Gaming Laptops" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={deviceTab === tab.id}
                    onClick={() => setDeviceTab(tab.id)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      deviceTab === tab.id
                        ? "bg-primary text-white"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <ProductGrid products={deviceFiltered} columns={4} />
          </section>
        );

      case "testimonials":
        return (
          <section key="testimonials" className="py-14">
            <div className="mx-auto mb-8 max-w-7xl px-4 sm:px-6 lg:px-8">
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Trusted by Builders Across Pakistan
              </h2>
              <p className="mt-1 text-sm text-muted">
                Verified reviews from developers, students, and designers.
              </p>
            </div>

            <Marquee>
              {content.testimonials.map((item) => (
                <div
                  key={item.id}
                  className="w-80 shrink-0 rounded-card border border-border bg-surface p-6 shadow-soft"
                >
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-foreground">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                  <div className="mt-4 border-t border-border pt-3">
                    <p className="text-xs font-bold text-foreground">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-muted">
                      {item.role} · {item.city}
                    </p>
                  </div>
                </div>
              ))}
            </Marquee>
          </section>
        );

      case "ugcGallery":
        return (
          <section
            key="ugcGallery"
            className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
          >
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Community Setups
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Tag {settings.instagramHandle} to get your desk featured.
                </p>
              </div>
              <a
                href={`https://instagram.com/${settings.instagramHandle.replace(/^@/, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                <Camera className="h-4 w-4" />
                {settings.instagramHandle}
              </a>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {UGC_PHOTOS.map((photo) => (
                <div
                  key={photo.id}
                  className="group relative aspect-square overflow-hidden rounded-card border border-border bg-surface shadow-soft"
                >
                  <SafeImage
                    src={photo.image}
                    alt={`Desk setup by ${photo.handle}`}
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-4 text-white">
                    <p className="text-xs font-bold">{photo.handle}</p>
                    <p className="text-[11px] opacity-80">{photo.city}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      case "newsletter":
        return <Newsletter key="newsletter" />;

      default:
        return null;
    }
  };

  return (
    <>
      {content.sectionOrder.map((id) => renderSection(id))}
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </>
  );
}
