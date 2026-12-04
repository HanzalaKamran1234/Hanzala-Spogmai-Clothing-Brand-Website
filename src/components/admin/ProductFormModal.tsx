"use client";

import React, { useState } from "react";
import Image from "next/image";
import { CategoryItem, Product } from "@/types";
import { formatPKR } from "@/utils/format";
import {
  Upload,
  X,
  ArrowLeft,
  ArrowRight,
  Star,
  Plus,
  Loader2,
  Check,
} from "lucide-react";

interface ProductFormProps {
  initialProduct?: Product | null;
  categories: CategoryItem[];
  onSave: (payload: Partial<Product>, existingId?: string) => Promise<void>;
  onCancel: () => void;
}

const STANDARD_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "Custom"];
const STANDARD_COLLECTIONS = [
  "New Arrivals",
  "Premium Casualwear",
  "Traditional Menswear",
  "Formal Wear",
  "Modern Classics",
  "Everyday Essentials",
];

async function optimizeImageFile(file: File): Promise<File> {
  if (typeof window === "undefined" || file.size < 450 * 1024) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const maxDim = 1600;
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.86)
    );
    if (!blob) return file;
    const baseName = file.name.replace(/\.[^/.]+$/, "");
    return new File([blob], `${baseName}.webp`, { type: "image/webp" });
  } catch {
    return file;
  }
}

export function ProductForm({
  initialProduct,
  categories,
  onSave,
  onCancel,
}: ProductFormProps) {
  const isEditing = Boolean(initialProduct);

  const [name, setName] = useState(initialProduct?.name || "");
  const [subtitle, setSubtitle] = useState(initialProduct?.subtitle || "");
  const [slug, setSlug] = useState(initialProduct?.slug || "");
  const [sku, setSku] = useState(initialProduct?.sku || "");
  const [category, setCategory] = useState(
    initialProduct?.category || categories[0]?.name || "Tracksuits"
  );
  const [collection, setCollection] = useState(
    initialProduct?.collection || "New Arrivals"
  );
  const [price, setPrice] = useState(
    initialProduct ? String(initialProduct.price) : "3500"
  );
  const [originalPrice, setOriginalPrice] = useState(
    initialProduct?.originalPrice ? String(initialProduct.originalPrice) : ""
  );
  const [stockQuantity, setStockQuantity] = useState(
    initialProduct ? String(initialProduct.stockQuantity) : "25"
  );
  const [inStock, setInStock] = useState(initialProduct?.inStock ?? true);
  const [isPublished, setIsPublished] = useState(
    initialProduct?.isPublished !== false
  );
  const [isFeatured, setIsFeatured] = useState(
    Boolean(initialProduct?.isFeatured ?? true)
  );
  const [isNewArrival, setIsNewArrival] = useState(
    Boolean(initialProduct?.isNewArrival ?? true)
  );
  const [isBestSeller, setIsBestSeller] = useState(
    Boolean(initialProduct?.isBestSeller)
  );
  const [description, setDescription] = useState(
    initialProduct?.description || ""
  );
  const [fabric, setFabric] = useState(
    initialProduct?.fabric || "Casualwear Knit"
  );
  const [sizes, setSizes] = useState<string[]>(
    initialProduct?.sizes?.length
      ? initialProduct.sizes
      : ["S", "M", "L", "XL", "XXL"]
  );
  const [colors, setColors] = useState<{ name: string; hex: string }[]>(
    initialProduct?.colors || []
  );
  const [newColorName, setNewColorName] = useState("");
  const [newColorHex, setNewColorHex] = useState("#000000");

  const [images, setImages] = useState<string[]>(initialProduct?.images || []);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const [seoTitle, setSeoTitle] = useState(initialProduct?.seoTitle || "");
  const [seoDescription, setSeoDescription] = useState(
    initialProduct?.seoDescription || ""
  );

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const handleToggleSize = (sz: string) => {
    setSizes((prev) =>
      prev.includes(sz) ? prev.filter((s) => s !== sz) : [...prev, sz]
    );
  };

  const handleAddColor = () => {
    if (!newColorName.trim()) return;
    setColors((prev) => [
      ...prev,
      { name: newColorName.trim(), hex: newColorHex || "#000000" },
    ]);
    setNewColorName("");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    setUploadError("");

    try {
      const uploadedUrls: string[] = [];
      for (const rawFile of files) {
        const optimized = await optimizeImageFile(rawFile);
        const fd = new FormData();
        fd.append("file", optimized);

        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        });
        const data = await res.json();
        if (!res.ok || !data.url) {
          throw new Error(data.error || "Failed to upload image.");
        }
        uploadedUrls.push(data.url);
      }
      setImages((prev) => [...prev, ...uploadedUrls]);
    } catch (err: any) {
      setUploadError(err.message || "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, trimmed]);
    setImageUrlInput("");
  };

  const handleMoveImage = (idx: number, direction: -1 | 1) => {
    const target = idx + direction;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[idx], next[target]] = [next[target], next[idx]];
    setImages(next);
  };

  const handleSetMainImage = (idx: number) => {
    if (idx === 0) return;
    const next = [...images];
    const [picked] = next.splice(idx, 1);
    next.unshift(picked);
    setImages(next);
  };

  const handleRemoveImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    const numPrice = Number(price);
    const numOrig = originalPrice ? Number(originalPrice) : undefined;
    const numStock = Math.max(0, Number(stockQuantity) || 0);

    if (!name.trim()) {
      setFormError("Product name is required.");
      return;
    }
    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      setFormError("Please enter a valid price in PKR.");
      return;
    }
    if (numOrig !== undefined && numOrig < numPrice) {
      setFormError("Original (before-sale) price must be higher than or equal to the sale price.");
      return;
    }

    setSaving(true);
    try {
      await onSave(
        {
          name: name.trim(),
          subtitle: subtitle.trim(),
          slug: slug.trim() || undefined,
          sku: sku.trim() || undefined,
          category,
          collection,
          price: numPrice,
          originalPrice: numOrig,
          stockQuantity: numStock,
          inStock: inStock && numStock > 0,
          isPublished,
          isFeatured,
          isNewArrival,
          isBestSeller,
          description: description.trim(),
          fabric: fabric.trim(),
          sizes: sizes.length ? sizes : ["M", "L"],
          colors,
          images,
          seoTitle: seoTitle.trim() || undefined,
          seoDescription: seoDescription.trim() || undefined,
        },
        initialProduct?.id
      );
    } catch (err: any) {
      setFormError(err.message || "Could not save product.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {formError && (
        <div className="p-3.5 border border-red-600 bg-red-50 text-red-700 text-xs font-medium">
          {formError}
        </div>
      )}

      {/* Basic Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="text-[11px] uppercase tracking-wider text-neutral-600 font-semibold block mb-1.5">
            Product Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. SPOGMAI Classic Men's Tracksuit"
            className="w-full bg-[#F5F5F5] border border-black/15 px-3.5 py-3 text-sm text-black focus:outline-none focus:border-black"
          />
        </div>

        <div>
          <label className="text-[11px] uppercase tracking-wider text-neutral-600 font-semibold block mb-1.5">
            Short Subtitle
          </label>
          <input
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="e.g. Relaxed-fit hoodie and cuffed joggers"
            className="w-full bg-[#F5F5F5] border border-black/15 px-3.5 py-2.5 text-xs text-black focus:outline-none focus:border-black"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-[11px] uppercase tracking-wider text-neutral-600 font-semibold block mb-1.5">
              SKU
            </label>
            <input
              type="text"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="Auto if empty"
              className="w-full bg-[#F5F5F5] border border-black/15 px-3 py-2.5 text-xs text-black font-mono focus:outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="text-[11px] uppercase tracking-wider text-neutral-600 font-semibold block mb-1.5">
              URL Slug
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="auto-generated"
              className="w-full bg-[#F5F5F5] border border-black/15 px-3 py-2.5 text-xs text-black font-mono focus:outline-none focus:border-black"
            />
          </div>
        </div>

        <div>
          <label className="text-[11px] uppercase tracking-wider text-neutral-600 font-semibold block mb-1.5">
            Category *
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full bg-[#F5F5F5] border border-black/15 px-3.5 py-2.5 text-xs text-black focus:outline-none focus:border-black"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-[11px] uppercase tracking-wider text-neutral-600 font-semibold block mb-1.5">
            Collection
          </label>
          <select
            value={collection}
            onChange={(e) => setCollection(e.target.value)}
            className="w-full bg-[#F5F5F5] border border-black/15 px-3.5 py-2.5 text-xs text-black focus:outline-none focus:border-black"
          >
            {STANDARD_COLLECTIONS.map((col) => (
              <option key={col} value={col}>
                {col}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Pricing & Stock */}
      <div className="p-4 bg-[#F5F5F5] border border-black/10 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="text-[11px] uppercase tracking-wider text-neutral-600 font-semibold block mb-1.5">
            Selling Price (PKR) *
          </label>
          <input
            type="number"
            required
            min={1}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full bg-white border border-black/20 px-3 py-2.5 text-sm font-mono font-semibold text-black focus:outline-none focus:border-black"
          />
          <span className="text-[10px] text-neutral-500 mt-1 block">
            Shows as {formatPKR(Number(price) || 0)}
          </span>
        </div>

        <div>
          <label className="text-[11px] uppercase tracking-wider text-neutral-600 font-semibold block mb-1.5">
            Original Price Before Sale (Optional)
          </label>
          <input
            type="number"
            min={0}
            value={originalPrice}
            onChange={(e) => setOriginalPrice(e.target.value)}
            placeholder="Leave empty if not on sale"
            className="w-full bg-white border border-black/20 px-3 py-2.5 text-sm font-mono text-black focus:outline-none focus:border-black"
          />
        </div>

        <div>
          <label className="text-[11px] uppercase tracking-wider text-neutral-600 font-semibold block mb-1.5">
            Stock Quantity *
          </label>
          <input
            type="number"
            required
            min={0}
            value={stockQuantity}
            onChange={(e) => setStockQuantity(e.target.value)}
            className="w-full bg-white border border-black/20 px-3 py-2.5 text-sm font-mono font-semibold text-black focus:outline-none focus:border-black"
          />
        </div>
      </div>

      {/* Description */}
      <div className="space-y-3">
        <div>
          <label className="text-[11px] uppercase tracking-wider text-neutral-600 font-semibold block mb-1.5">
            Product Description
          </label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the garment cleanly and accurately..."
            className="w-full bg-[#F5F5F5] border border-black/15 px-3.5 py-2.5 text-xs text-black focus:outline-none focus:border-black"
          />
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-wider text-neutral-600 font-semibold block mb-1.5">
            Fabric / Construction
          </label>
          <input
            type="text"
            value={fabric}
            onChange={(e) => setFabric(e.target.value)}
            className="w-full bg-[#F5F5F5] border border-black/15 px-3.5 py-2.5 text-xs text-black focus:outline-none focus:border-black"
          />
        </div>
      </div>

      {/* Product Image Upload (Mobile & Desktop) */}
      <div className="p-4 border border-black/15 bg-white space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-xs uppercase tracking-wider font-semibold text-black">
              Product Photos ({images.length})
            </h4>
            <p className="text-[11px] text-neutral-500">
              Upload photos directly from your phone or computer. First photo is the main image.
            </p>
          </div>

          <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-black text-white text-xs uppercase tracking-wider font-semibold cursor-pointer hover:bg-neutral-800 transition-colors">
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                <span>Upload Photos</span>
              </>
            )}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              disabled={uploading}
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        {uploadError && (
          <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs">
            {uploadError}
          </div>
        )}

        {/* Paste URL fallback */}
        <div className="flex gap-2">
          <input
            type="text"
            value={imageUrlInput}
            onChange={(e) => setImageUrlInput(e.target.value)}
            placeholder="Or paste an image URL / /images/products/..."
            className="flex-1 bg-[#F5F5F5] border border-black/15 px-3 py-2 text-xs text-black font-mono focus:outline-none focus:border-black"
          />
          <button
            type="button"
            onClick={handleAddImageUrl}
            className="px-4 py-2 border border-black/20 text-xs font-semibold text-black hover:bg-black hover:text-white transition-colors"
          >
            Add URL
          </button>
        </div>

        {images.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {images.map((img, idx) => (
              <div key={img + idx} className="border border-black/15 bg-[#F5F5F5] p-2 space-y-2">
                <div className="relative aspect-[4/5] bg-neutral-200 overflow-hidden">
                  <Image src={img} alt={`Preview ${idx + 1}`} fill className="object-cover" />
                  {idx === 0 && (
                    <span className="absolute top-1.5 left-1.5 bg-black text-white text-[9px] uppercase tracking-wider px-2 py-0.5 font-semibold">
                      Main
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-1">
                  <button
                    type="button"
                    onClick={() => handleMoveImage(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 border border-black/15 bg-white text-black disabled:opacity-30"
                    title="Move left"
                  >
                    <ArrowLeft className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetMainImage(idx)}
                    disabled={idx === 0}
                    className="p-1.5 border border-black/15 bg-white text-black disabled:opacity-30"
                    title="Set as main image"
                  >
                    <Star className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveImage(idx, 1)}
                    disabled={idx === images.length - 1}
                    className="p-1.5 border border-black/15 bg-white text-black disabled:opacity-30"
                    title="Move right"
                  >
                    <ArrowRight className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    className="p-1.5 border border-red-200 bg-red-50 text-red-700"
                    title="Remove photo"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sizes & Colors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 border border-black/10 bg-[#F5F5F5] space-y-2.5">
          <label className="text-[11px] uppercase tracking-wider text-neutral-600 font-semibold block">
            Available Sizes
          </label>
          <div className="flex flex-wrap gap-2">
            {STANDARD_SIZES.map((sz) => {
              const active = sizes.includes(sz);
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() => handleToggleSize(sz)}
                  className={`px-3 py-2 text-xs font-semibold border transition-colors ${
                    active
                      ? "bg-black text-white border-black"
                      : "bg-white text-black border-black/15"
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-4 border border-black/10 bg-[#F5F5F5] space-y-2.5">
          <label className="text-[11px] uppercase tracking-wider text-neutral-600 font-semibold block">
            Available Colours
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={newColorName}
              onChange={(e) => setNewColorName(e.target.value)}
              placeholder="e.g. Obsidian Black"
              className="flex-1 bg-white border border-black/15 px-3 py-2 text-xs text-black"
            />
            <input
              type="color"
              value={newColorHex}
              onChange={(e) => setNewColorHex(e.target.value)}
              className="w-10 h-9 border border-black/15 bg-white cursor-pointer"
            />
            <button
              type="button"
              onClick={handleAddColor}
              className="px-3 py-2 bg-black text-white text-xs font-semibold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          {colors.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {colors.map((c, idx) => (
                <span
                  key={c.name + idx}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-black/15 text-xs text-black"
                >
                  <span
                    className="w-2.5 h-2.5 border border-black/20"
                    style={{ backgroundColor: c.hex }}
                  />
                  {c.name}
                  <button
                    type="button"
                    onClick={() => setColors((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-neutral-400 hover:text-black"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Visibility & Badges */}
      <div className="p-4 border border-black/10 bg-[#F5F5F5] grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
        {[
          { label: "Published", val: isPublished, set: setIsPublished },
          { label: "In Stock", val: inStock, set: setInStock },
          { label: "Featured", val: isFeatured, set: setIsFeatured },
          { label: "New Arrival", val: isNewArrival, set: setIsNewArrival },
          { label: "Best Seller", val: isBestSeller, set: setIsBestSeller },
        ].map((flag) => (
          <label key={flag.label} className="flex items-center gap-2 cursor-pointer font-medium">
            <input
              type="checkbox"
              checked={flag.val}
              onChange={(e) => flag.set(e.target.checked)}
              className="w-4 h-4 accent-black"
            />
            <span>{flag.label}</span>
          </label>
        ))}
      </div>

      {/* SEO Fields */}
      <div className="p-4 border border-black/10 bg-white space-y-3">
        <h4 className="text-[11px] uppercase tracking-wider text-neutral-600 font-semibold">
          Google Search (SEO) Settings — Optional
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="text-[10px] uppercase tracking-wider text-neutral-500 block mb-1">
              SEO Title
            </label>
            <input
              type="text"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              placeholder={`${name || "Product"} | SPOGMAI Karachi`}
              className="w-full bg-[#F5F5F5] border border-black/15 px-3 py-2 text-xs text-black"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-wider text-neutral-500 block mb-1">
              SEO Meta Description
            </label>
            <input
              type="text"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              placeholder="Defaults automatically from product description"
              className="w-full bg-[#F5F5F5] border border-black/15 px-3 py-2 text-xs text-black"
            />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-3.5 border border-black/20 text-xs uppercase tracking-widest font-semibold text-black hover:bg-neutral-100"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving || uploading}
          className="flex-1 py-3.5 bg-black text-white text-xs uppercase tracking-widest font-semibold hover:bg-neutral-800 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Check className="w-4 h-4" />
              <span>{isEditing ? "Save Changes" : "Publish Product"}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
