"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

export type MarqueeProps = {
  children: React.ReactNode;
  durationSeconds?: number;
};

/** Smooth continuous auto-scrolling marquee respecting reduced-motion preferences. */
export function Marquee({ children, durationSeconds = 32 }: MarqueeProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <div className="flex gap-5 overflow-x-auto pb-2">{children}</div>
    );
  }

  return (
    <div className="relative overflow-hidden py-2">
      <motion.div
        className="flex w-max gap-5"
        animate={{ x: ["0%", "-50%"] }}
        transition={{
          repeat: Infinity,
          ease: "linear",
          duration: durationSeconds,
        }}
      >
        <div className="flex shrink-0 gap-5">{children}</div>
        <div className="flex shrink-0 gap-5" aria-hidden="true">
          {children}
        </div>
      </motion.div>
    </div>
  );
}

