"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Product } from "@/types";
import { formatPKR } from "@/utils/format";
import { useCart } from "@/context/CartContext";
import { Heart, Eye, ShoppingBag, Check } from "lucide-react";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [added, setAdded] = useState(false);
  const { addToCart, toggleWishlist, isInWishlist, setQuickViewProduct } = useCart();

  const isFavorited = isInWishlist(product.id);
  const hasDiscount = Boolean(product.originalPrice && product.originalPrice > product.price);
  const discountPercent = hasDiscount
    ? Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)
    : 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.inStock) return;
    const defaultSize = product.sizes[0] || "M";
    addToCart(product, defaultSize, product.colors[0]?.name, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div
      className="group flex flex-col bg-white border border-neutral-200 hover:border-black/40 transition-colors duration-200"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Product Image */}
      <Link
        href={`/product/${product.slug || product.id}`}
        className="relative aspect-[4/5] w-full overflow-hidden bg-neutral-100 block"
      >
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          priority={priority}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className={`object-cover object-top transition-opacity duration-500 ${
            isHovered && product.images[1] ? "opacity-0" : "opacity-100"
          }`}
        />

        {product.images[1] && (
          <Image
            src={product.images[1]}
            alt={`${product.name} alternate view`}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={`object-cover object-top absolute inset-0 transition-opacity duration-500 ${
              isHovered ? "opacity-100" : "opacity-0"
            }`}
          />
        )}

        {/* Essential Top-Left Badge (Sale or New) */}
        {(hasDiscount || product.isNewArrival || !product.inStock) && (
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
            {!product.inStock ? (
              <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-neutral-800 text-white">
                Sold Out
              </span>
            ) : hasDiscount ? (
              <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-[#D71920] text-white">
                -{discountPercent}% SALE
              </span>
            ) : product.isNewArrival ? (
              <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-black text-white">
                New
              </span>
            ) : null}
          </div>
        )}

        {/* Top-Right Wishlist & Quick View */}
        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 z-10">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            className={`p-1.5 sm:p-2 border transition-colors ${
              isFavorited
                ? "bg-black text-white border-black"
                : "bg-white/90 text-neutral-800 border-neutral-200 hover:bg-black hover:text-white hover:border-black"
            }`}
            title={isFavorited ? "Remove from wishlist" : "Add to wishlist"}
            aria-label="Wishlist"
          >
            <Heart className={`w-3.5 h-3.5 ${isFavorited ? "fill-current" : ""}`} />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setQuickViewProduct(product);
            }}
            className="hidden sm:flex p-2 bg-white/90 text-neutral-800 border border-neutral-200 hover:bg-black hover:text-white hover:border-black opacity-0 group-hover:opacity-100 transition-all"
            title="Quick View"
            aria-label="Quick View"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Desktop Hover Quick Add */}
        {product.inStock && (
          <div className="hidden sm:block absolute bottom-2.5 inset-x-2.5 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button
              type="button"
              onClick={handleQuickAdd}
              className="w-full py-2 bg-black/90 hover:bg-black text-white text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors flex items-center justify-center gap-1.5"
            >
              {added ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Added ({product.sizes[0] || "M"})</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Quick Add</span>
                </>
              )}
            </button>
          </div>
        )}
      </Link>

      {/* Clean Purchase-Focused Product Info */}
      <div className="p-3 sm:p-4 flex flex-col justify-between flex-1 gap-2">
        <Link href={`/product/${product.slug || product.id}`} className="block">
          <h3 className="text-xs sm:text-sm font-medium text-black group-hover:text-neutral-600 transition-colors line-clamp-2 leading-snug">
            {product.name}
          </h3>
        </Link>

        <div className="space-y-2">
          {/* Price Row */}
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className={`text-sm font-semibold ${hasDiscount ? "text-[#D71920]" : "text-black"}`}>
              {formatPKR(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-neutral-400 line-through">
                {formatPKR(product.originalPrice!)}
              </span>
            )}
          </div>

          {/* Color Swatches & Size Availability */}
          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-neutral-100">
            {product.colors.length > 0 ? (
              <div className="flex items-center gap-1" aria-label="Available colors">
                {product.colors.slice(0, 4).map((color) => (
                  <span
                    key={color.name}
                    title={color.name}
                    className="w-3 h-3 rounded-full border border-neutral-300 flex-shrink-0"
                    style={{ backgroundColor: color.hex }}
                  />
                ))}
                {product.colors.length > 4 && (
                  <span className="text-[10px] text-neutral-500 ml-0.5">
                    +{product.colors.length - 4}
                  </span>
                )}
              </div>
            ) : (
              <span />
            )}

            {product.sizes.length > 0 && (
              <span className="text-[10px] text-neutral-500 uppercase tracking-wide truncate">
                {product.sizes.length > 1
                  ? `${product.sizes[0]}–${product.sizes[product.sizes.length - 1]}`
                  : product.sizes[0]}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
