"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Sparkles, Truck, ShieldCheck } from "lucide-react";
import { useLiveContent } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { SafeImage } from "@/components/ui/SafeImage";

/** Hero section with bold typography, dual CTAs, and cursor-reactive parallax desk composition. */
export function Hero() {
  const content = useLiveContent();
  const prefersReduced = useReducedMotion();
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx * 14, y: ny * -14 });
  };

  return (
    <section
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      className="relative overflow-hidden py-12 sm:py-16 lg:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-pastel-lavender/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-pastel-mint/45 blur-3xl"
      />

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="space-y-6 lg:col-span-6"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-soft">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            {content.heroBadge}
          </span>

          <h1 className="text-4xl font-bold leading-[1.12] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            {content.heroTitle}
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            {content.heroSubtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <Link href="/shop">
              <Button size="lg">
                {content.heroPrimaryCta}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="#build-setup">
              <Button variant="outline" size="lg">
                {content.heroSecondaryCta}
              </Button>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-3 text-xs font-medium text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-4 w-4 text-primary" />
              Free delivery over Rs 5,000
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-primary" />
              1-Year Replacement Warranty
            </span>
          </div>
        </motion.div>

        <div className="relative lg:col-span-6">
          <div
            className="relative mx-auto max-w-lg transition-transform duration-200 ease-out"
            style={{
              transform: prefersReduced
                ? undefined
                : `perspective(1100px) rotateY(${tilt.x * 0.45}deg) rotateX(${tilt.y * 0.45}deg)`,
            }}
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-card-lg border border-border bg-surface p-3 shadow-soft-lg">
              <div className="relative h-full w-full overflow-hidden rounded-2xl">
                <SafeImage
                  src={content.heroImage}
                  alt="Modern laptop workspace setup"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 520px"
                  className="object-cover"
                />
              </div>
            </div>

            {/* Floating parallax stand card */}
            <div
              className="absolute -left-4 -bottom-5 hidden w-48 rounded-2xl border border-border bg-surface/95 p-3 shadow-soft-lg backdrop-blur-sm sm:block transition-transform duration-200"
              style={{
                transform: prefersReduced
                  ? undefined
                  : `translate(${tilt.x * -1.1}px, ${tilt.y * -1.1}px)`,
              }}
            >
              <div className="flex items-center gap-3">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-pastel-lavender">
                  <SafeImage
                    src="https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=400&q=80"
                    alt="AeroLift Pro Stand"
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <p className="text-xs font-bold text-foreground">
                    AeroLift Pro
                  </p>
                  <p className="text-[11px] font-semibold text-primary">
                    360° Swivel Stand
                  </p>
                </div>
              </div>
            </div>

            {/* Floating parallax mouse/hub badge */}
            <div
              className="absolute -right-3 -top-5 hidden rounded-2xl border border-border bg-pastel-mint px-4 py-2.5 text-[#111111] shadow-soft-lg sm:block transition-transform duration-200"
              style={{
                transform: prefersReduced
                  ? undefined
                  : `translate(${tilt.x * 1.2}px, ${tilt.y * 1.2}px)`,
              }}
            >
              <p className="text-xs font-bold">Cash on Delivery</p>
              <p className="text-[11px] opacity-80">Lahore · Khi · Isb + 40 cities</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

