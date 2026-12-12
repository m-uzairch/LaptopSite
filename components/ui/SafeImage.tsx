"use client";

import React, { useState } from "react";
import Image, { ImageProps } from "next/image";

const FALLBACK_DATA_URL =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Crect width='800' height='600' fill='%23F3F2EC'/%3E%3Crect x='270' y='190' width='260' height='170' rx='16' fill='%23D9D2FF'/%3E%3Crect x='230' y='370' width='340' height='20' rx='10' fill='%234F46E5' opacity='0.25'/%3E%3Ctext x='400' y='440' text-anchor='middle' font-family='sans-serif' font-size='20' fill='%236B6B6B'%3EDeskCraft Gear%3C/text%3E%3C/svg%3E";

type SafeImageProps = Omit<ImageProps, "src"> & {
  src: string;
};

/** Next/Image wrapper with resilient fallback if remote image or data URL fails. */
export function SafeImage({ src, alt, ...props }: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = !src || failed ? FALLBACK_DATA_URL : src;
  const isDataUrl = resolvedSrc.startsWith("data:");

  return (
    <Image
      {...props}
      src={resolvedSrc}
      alt={alt}
      unoptimized={isDataUrl || props.unoptimized}
      onError={() => setFailed(true)}
    />
  );
}

