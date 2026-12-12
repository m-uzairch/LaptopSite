"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";

export type ImageGalleryProps = {
  images: string[];
  alt: string;
};

/** Product image gallery with hover zoom, thumbnail switcher, and mobile touch swipe. */
export function ImageGallery({ images, alt }: ImageGalleryProps) {
  const safeImages = images.length > 0 ? images : [""];
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const prev = () =>
    setActiveIndex((i) => (i - 1 + safeImages.length) % safeImages.length);
  const next = () => setActiveIndex((i) => (i + 1) % safeImages.length);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin({ x, y });
  };

  return (
    <div className="space-y-3">
      <div
        onMouseEnter={() => setZoomed(true)}
        onMouseLeave={() => setZoomed(false)}
        onMouseMove={handleMouseMove}
        onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchStartX === null) return;
          const delta = e.changedTouches[0].clientX - touchStartX;
          if (delta > 45) prev();
          if (delta < -45) next();
          setTouchStartX(null);
        }}
        className="relative aspect-[4/3] overflow-hidden rounded-card-lg border border-border bg-surface shadow-soft"
      >
        <SafeImage
          src={safeImages[activeIndex]}
          alt={`${alt} - photo ${activeIndex + 1}`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 560px"
          className="object-cover transition-transform duration-300"
          style={{
            transform: zoomed ? "scale(1.55)" : "scale(1)",
            transformOrigin: `${origin.x}% ${origin.y}%`,
          }}
        />

        <span className="pointer-events-none absolute bottom-3 right-3 hidden items-center gap-1 rounded-full bg-surface/85 px-2.5 py-1 text-[11px] font-medium text-foreground shadow-soft md:inline-flex">
          <ZoomIn className="h-3.5 w-3.5" /> Hover to zoom
        </span>

        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 text-foreground shadow-soft hover:bg-surface cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 text-foreground shadow-soft hover:bg-surface cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {safeImages.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {safeImages.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View photo ${idx + 1}`}
              className={`relative h-18 w-20 shrink-0 overflow-hidden rounded-2xl border-2 transition-all cursor-pointer ${
                idx === activeIndex
                  ? "border-primary shadow-soft"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <SafeImage
                src={img}
                alt={`${alt} thumbnail ${idx + 1}`}
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

