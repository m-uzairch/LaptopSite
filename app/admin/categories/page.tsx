"use client";

import React, { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import {
  createCategory,
  deleteCategory,
  reorderCategories,
  updateCategory,
  useHydrated,
  useLiveCategories,
  useLiveProducts,
} from "@/lib/api";
import { slugify } from "@/lib/utils";
import { useToastStore } from "@/store/toast";
import { Category } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { SafeImage } from "@/components/ui/SafeImage";

export default function AdminCategoriesPage() {
  const hydrated = useHydrated();
  const categories = useLiveCategories(true);
  const products = useLiveProducts(true);
  const showToast = useToastStore((s) => s.show);

  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [coverImage, setCoverImage] = useState(
    "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=900&q=80"
  );
  const [isVisible, setIsVisible] = useState(true);

  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [reassignSlug, setReassignSlug] = useState("");

  const resetForm = () => {
    setEditing(null);
    setName("");
    setSlug("");
    setDescription("");
    setCoverImage(
      "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=900&q=80"
    );
    setIsVisible(true);
  };

  const startEdit = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description);
    setCoverImage(cat.coverImage);
    setIsVisible(cat.isVisible);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const cleanSlug = slug.trim() || slugify(name);

    if (editing) {
      await updateCategory(editing.id, {
        name: name.trim(),
        slug: cleanSlug,
        description: description.trim(),
        coverImage: coverImage.trim(),
        isVisible,
      });
      showToast({ title: "Category updated", variant: "success" });
    } else {
      await createCategory({
        name: name.trim(),
        slug: cleanSlug,
        description: description.trim() || "Curated laptop accessories.",
        coverImage: coverImage.trim(),
        isVisible,
      });
      showToast({ title: "Category created", variant: "success" });
    }
    resetForm();
  };

  const move = async (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= categories.length) return;
    const ids = categories.map((c) => c.id);
    [ids[idx], ids[nextIdx]] = [ids[nextIdx], ids[idx]];
    await reorderCategories(ids);
    showToast({ title: "Category order updated", variant: "info" });
  };

  const openDelete = (cat: Category) => {
    const others = categories.filter((c) => c.id !== cat.id);
    setReassignSlug(others[0]?.slug ?? "");
    setDeleteTarget(cat);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const count = products.filter((p) => p.category === deleteTarget.slug).length;
    const res = await deleteCategory(
      deleteTarget.id,
      count > 0 ? reassignSlug : undefined
    );
    if (!res.ok) {
      showToast({
        title: "Cannot delete category",
        description: res.error,
        variant: "error",
      });
    } else {
      showToast({
        title: "Category deleted",
        description:
          count > 0
            ? `Moved ${count} product(s) to ${reassignSlug}.`
            : undefined,
        variant: "info",
      });
    }
    setDeleteTarget(null);
  };

  if (!hydrated) {
    return <div className="text-sm text-muted">Loading categories...</div>;
  }

  const attachedCount = deleteTarget
    ? products.filter((p) => p.category === deleteTarget.slug).length
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Categories</h1>
        <p className="text-xs text-muted">
          Add, edit, reorder, and toggle storefront category visibility.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-soft lg:col-span-4 h-fit"
        >
          <h2 className="text-sm font-bold text-foreground">
            {editing ? `Edit: ${editing.name}` : "Add New Category"}
          </h2>
          <Input
            label="Category Name"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!editing) setSlug(slugify(e.target.value));
            }}
          />
          <Input
            label="Slug"
            required
            value={slug}
            onChange={(e) => setSlug(slugify(e.target.value))}
          />
          <Input
            label="Cover Image URL"
            required
            value={coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wide text-muted">
              Description
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-2xl border border-border bg-surface p-3 text-xs text-foreground focus:border-primary focus:outline-none"
            />
          </div>
          <label className="flex items-center justify-between text-xs font-semibold cursor-pointer">
            <span>Visible on Store</span>
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
          </label>
          <div className="flex gap-2">
            <Button type="submit" size="sm" className="flex-1">
              <Plus className="h-4 w-4" />
              {editing ? "Update" : "Create"}
            </Button>
            {editing && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={resetForm}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>

        <div className="space-y-3 lg:col-span-8">
          {categories.map((cat, idx) => {
            const count = products.filter((p) => p.category === cat.slug).length;
            return (
              <div
                key={cat.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-4 shadow-soft"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-xl bg-background">
                    <SafeImage
                      src={cat.coverImage}
                      alt={cat.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-bold text-foreground">
                        {cat.name}
                      </p>
                      <Badge tone={cat.isVisible ? "mint" : "default"}>
                        {cat.isVisible ? "Visible" : "Hidden"}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted">
                      /{cat.slug} · {count} product(s)
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => move(idx, -1)}
                    aria-label="Move up"
                    className="rounded-lg p-1.5 text-muted hover:bg-background disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === categories.length - 1}
                    onClick={() => move(idx, 1)}
                    aria-label="Move down"
                    className="rounded-lg p-1.5 text-muted hover:bg-background disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await updateCategory(cat.id, {
                        isVisible: !cat.isVisible,
                      });
                      showToast({
                        title: !cat.isVisible
                          ? "Category shown"
                          : "Category hidden",
                        variant: "info",
                      });
                    }}
                    className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-foreground hover:bg-background cursor-pointer"
                  >
                    {cat.isVisible ? "Hide" : "Show"}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(cat)}
                    aria-label={`Edit ${cat.name}`}
                    className="rounded-lg p-1.5 text-muted hover:bg-background hover:text-primary cursor-pointer"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openDelete(cat)}
                    aria-label={`Delete ${cat.name}`}
                    className="rounded-lg p-1.5 text-muted hover:bg-red-50 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[90] flex items-center justify-center p-4"
        >
          <div
            onClick={() => setDeleteTarget(null)}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />
          <div className="relative z-10 w-full max-w-md space-y-4 rounded-card border border-border bg-surface p-6 shadow-soft-lg">
            <h3 className="text-base font-bold text-foreground">
              Delete &ldquo;{deleteTarget.name}&rdquo;?
            </h3>
            {attachedCount > 0 ? (
              <div className="space-y-3">
                <p className="text-xs text-muted">
                  This category currently contains{" "}
                  <strong>{attachedCount}</strong> product(s). Choose a
                  category to move them to before deleting:
                </p>
                <select
                  value={reassignSlug}
                  onChange={(e) => setReassignSlug(e.target.value)}
                  className="h-10 w-full rounded-xl border border-border bg-background px-3 text-xs text-foreground"
                >
                  {categories
                    .filter((c) => c.id !== deleteTarget.id)
                    .map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </div>
            ) : (
              <p className="text-xs text-muted">
                No products belong to this category. It can be safely deleted.
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                disabled={attachedCount > 0 && !reassignSlug}
                onClick={confirmDelete}
              >
                {attachedCount > 0 ? "Move Products & Delete" : "Delete"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
