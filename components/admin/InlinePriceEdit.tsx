"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pencil } from "lucide-react";
import { formatPrice } from "@/lib/format";

export type InlinePriceEditProps = {
  value: number;
  currencyLabel: string;
  onSave: (nextPrice: number) => void;
};

/** Click-to-edit inline PKR price cell: Enter saves, Escape cancels. */
export function InlinePriceEdit({
  value,
  currencyLabel,
  onSave,
}: InlinePriceEditProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const commit = () => {
    const num = Number(draft);
    if (Number.isFinite(num) && num >= 0 && num !== value) {
      onSave(Math.round(num));
    } else {
      setDraft(String(value));
    }
    setEditing(false);
  };

  if (editing) {
    return (
      <input
        ref={inputRef}
        type="number"
        min={0}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit();
          } else if (e.key === "Escape") {
            setDraft(String(value));
            setEditing(false);
          }
        }}
        aria-label="Edit price"
        className="h-8 w-24 rounded-lg border border-primary bg-surface px-2 text-xs font-bold text-foreground focus:outline-none"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        setDraft(String(value));
        setEditing(true);
      }}
      title="Click to edit price"
      className="group inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-bold text-foreground hover:bg-background cursor-pointer"
    >
      <span>{formatPrice(value, currencyLabel)}</span>
      <Pencil className="h-3 w-3 text-muted opacity-0 transition-opacity group-hover:opacity-100" />
    </button>
  );
}
