"use client";

import React, { useState } from "react";
import { ArrowUp, GripVertical, Plus, Star, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SafeImage } from "@/components/ui/SafeImage";

export type ImageManagerProps = {
  images: string[];
  onChange: (next: string[]) => void;
};

/** Media manager supporting URL entry, data-URL upload, drag-to-reorder, and primary selection. */
export function ImageManager({ images, onChange }: ImageManagerProps) {
  const [urlInput, setUrlInput] = useState("");
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const addUrl = () => {
    const clean = urlInput.trim();
    if (!clean) return;
    onChange([...images, clean]);
    setUrlInput("");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          onChange([...images, reader.result]);
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const makePrimary = (idx: number) => {
    if (idx === 0) return;
    const copy = [...images];
    const [picked] = copy.splice(idx, 1);
    onChange([picked, ...copy]);
  };

  const moveUp = (idx: number) => {
    if (idx === 0) return;
    const copy = [...images];
    [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
    onChange(copy);
  };

  const removeAt = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  const handleDrop = (targetIdx: number) => {
    if (dragIndex === null || dragIndex === targetIdx) return;
    const copy = [...images];
    const [moved] = copy.splice(dragIndex, 1);
    copy.splice(targetIdx, 0, moved);
    onChange(copy);
    setDragIndex(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <input
          type="url"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="Paste image URL (https://images.unsplash.com/...)"
          className="h-10 flex-1 min-w-[200px] rounded-xl border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted focus:border-primary focus:outline-none"
        />
        <Button type="button" variant="outline" size="sm" onClick={addUrl}>
          <Plus className="h-4 w-4" />
          Add URL
        </Button>
        <label className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-surface px-4 text-xs font-semibold text-foreground hover:bg-background cursor-pointer">
          <Upload className="h-3.5 w-3.5" />
          <span>Upload</span>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>
      </div>

      {images.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-4 text-center text-xs text-muted">
          No product images yet. Add a URL or upload an image above.
        </p>
      ) : (
        <ul className="space-y-2">
          {images.map((img, idx) => (
            <li
              key={`${img.slice(0, 32)}-${idx}`}
              draggable
              onDragStart={() => setDragIndex(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(idx)}
              className="flex items-center gap-3 rounded-2xl border border-border bg-background/60 p-2.5"
            >
              <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-muted" />
              <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-xl bg-surface">
                <SafeImage
                  src={img}
                  alt={`Product photo ${idx + 1}`}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-foreground">
                  {img.startsWith("data:") ? "Uploaded Data URL" : img}
                </p>
                {idx === 0 && (
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-pastel-mint px-2 py-0.5 text-[10px] font-bold text-[#111111]">
                    <Star className="h-3 w-3" /> Main Image
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                {idx > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => makePrimary(idx)}
                      title="Set as main image"
                      className="rounded-lg px-2 py-1 text-[11px] font-semibold text-primary hover:bg-primary/10 cursor-pointer"
                    >
                      Set Main
                    </button>
                    <button
                      type="button"
                      onClick={() => moveUp(idx)}
                      aria-label="Move image up"
                      className="rounded-lg p-1.5 text-muted hover:bg-surface hover:text-foreground cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => removeAt(idx)}
                  aria-label="Remove image"
                  className="rounded-lg p-1.5 text-muted hover:bg-red-50 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

