"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Product } from "@/types";
import { ProductCard } from "@/components/product/ProductCard";
import { useCart } from "@/context/CartContext";
import { formatPKR } from "@/utils/format";
import { SizeGuideModal } from "@/components/product/SizeGuideModal";
import { CompleteTheLook } from "@/components/product/CompleteTheLook";
import { ProductReviews } from "@/components/product/ProductReviews";
import {
  Heart,
  ShoppingBag,
  Truck,
  ShieldCheck,
  RotateCcw,
  Star,
  ChevronRight,
  ChevronLeft,
  Check,
  Share2,
  Zap,
} from "lucide-react";

export function ProductDetailClient({ product, allProducts }: { product: Product; allProducts: Product[] }) {
  const router = useRouter();

  const { addToCart, toggleWishlist, isInWishlist, showToast, setIsCartOpen } = useCart();
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0] || "M");
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || "Default");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [activeTab, setActiveTab] = useState<"details" | "fabric" | "shipping">("details");
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);

  // Touch swipe tracking for mobile gallery
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const isFavorited = isInWishlist(product.id);

  // Related products from same category, collection, or fallback featured pieces
  const relatedProducts = allProducts.filter(
    (p) => p.id !== product.id && (p.category === product.category || p.collection === product.collection)
  )
    .concat(allProducts.filter((p) => p.id !== product.id && p.category !== product.category && p.collection !== product.collection))
    .filter((p, idx, arr) => arr.findIndex((x) => x.id === p.id) === idx)
    .slice(0, 4);

  const handlePrevImage = () => {
    setSelectedImage((prev) => (prev === 0 ? product.images.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setSelectedImage((prev) => (prev === product.images.length - 1 ? 0 : prev + 1));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null || product.images.length <= 1) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    const deltaY = e.changedTouches[0].clientY - touchStartY.current;

    if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX < 0) {
        handleNextImage();
      } else {
        handlePrevImage();
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  const handleSelectColor = (colorName: string, index: number) => {
    setSelectedColor(colorName);
    if (product.colors.length === product.images.length && index < product.images.length) {
      setSelectedImage(index);
    }
  };

  const handleAddToCart = () => {
    if (!product.inStock) return;
    addToCart(product, selectedSize, selectedColor, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    if (!product.inStock) return;
    addToCart(product, selectedSize, selectedColor, quantity);
    setIsCartOpen(false);
    router.push("/cart");
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast("Link copied to clipboard!");
    }
  };

  const stockLabel = !product.inStock
    ? "Out of Stock"
    : product.stockQuantity <= 5
    ? `Low Stock — Only ${product.stockQuantity} Left`
    : `In Stock (${product.stockQuantity} Available)`;

  return (
    <div className="bg-[#FFFFFF] min-h-screen text-[#000000] pb-24">
      {/* Breadcrumb Navigation */}
      <div className="border-b border-black/10 bg-[#F5F5F5] py-3.5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center text-xs text-neutral-600 gap-2 flex-wrap">
          <Link href="/" className="hover:text-black transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
          <Link href="/shop" className="hover:text-black transition-colors">
            Shop
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
          <Link
            href={`/shop?category=${encodeURIComponent(product.category)}`}
            className="hover:text-black transition-colors"
          >
            {product.category}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
          <span className="text-black truncate max-w-xs">{product.name}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* ============ LEFT: INTERACTIVE IMAGE GALLERY (7 COLS) ============ */}
          <div className="lg:col-span-7 flex flex-col-reverse md:flex-row gap-4">
            {/* Clickable Thumbnails */}
            {product.images.length > 1 && (
              <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto md:max-h-[660px] pb-1 md:pb-0">
                {product.images.map((img, idx) => (
                  <button
                    key={img + idx}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    aria-label={`View image ${idx + 1}`}
                    className={`relative w-20 aspect-[4/5] flex-shrink-0 overflow-hidden border transition-all ${
                      selectedImage === idx
                        ? "border-black opacity-100"
                        : "border-black/15 opacity-55 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Main Image Viewport with Touch Swipe & Prev/Next Controls */}
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="flex-1 relative aspect-[4/5] overflow-hidden bg-[#F5F5F5] border border-black/15 group select-none touch-pan-y"
            >
              <Image
                src={product.images[selectedImage] || product.images[0]}
                alt={`${product.name} — view ${selectedImage + 1}`}
                fill
                priority
                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                sizes="(max-width: 1024px) 100vw, 58vw"
              />

              {/* Top Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-1.5 z-10">
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] bg-[#D71920] text-white">
                    Sale • -{Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                  </span>
                )}
                {product.isNewArrival && (
                  <span className="px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] bg-white text-black border border-black/15">
                    New Arrival
                  </span>
                )}
              </div>

              {/* Left / Right Navigation Arrows */}
              {product.images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevImage}
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/75 border border-white/20 text-white hover:bg-white hover:text-black transition-colors flex items-center justify-center z-10"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextImage}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/75 border border-white/20 text-white hover:bg-white hover:text-black transition-colors flex items-center justify-center z-10"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}

              {/* Image Index Counter & Mobile Swipe Dots */}
              <div className="absolute bottom-4 inset-x-4 flex items-center justify-between z-10 pointer-events-none">
                {product.images.length > 1 ? (
                  <div className="flex items-center gap-1.5 bg-black/75 border border-white/15 px-2.5 py-1.5 pointer-events-auto">
                    {product.images.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedImage(idx)}
                        aria-label={`Select photo ${idx + 1}`}
                        className={`h-1.5 transition-all ${
                          selectedImage === idx ? "w-5 bg-white" : "w-1.5 bg-white/40 hover:bg-white/70"
                        }`}
                      />
                    ))}
                  </div>
                ) : (
                  <span />
                )}
                <div className="bg-black/80 border border-white/15 px-3 py-1 text-[11px] font-mono text-white">
                  {selectedImage + 1} / {product.images.length}
                </div>
              </div>
            </div>
          </div>

          {/* ============ RIGHT: DETAILS & PURCHASE CONTROLS (5 COLS) ============ */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] uppercase tracking-[0.28em] text-[#777777] font-mono">
                    {product.category} • {product.sku}
                  </span>
                  <span
                    className={`text-[10px] uppercase tracking-[0.2em] px-2.5 py-0.5 border ${
                      product.inStock
                        ? "border-black/30 text-black bg-black/5"
                        : "border-black/15 text-neutral-500 bg-neutral-100"
                    }`}
                  >
                    {stockLabel}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif font-normal text-black mt-2 leading-tight">
                  {product.name}
                </h1>
                <p className="text-xs sm:text-sm text-neutral-600 mt-1.5 font-light">
                  {product.subtitle}
                </p>
              </div>

              {/* Price & Rating */}
              <div className="flex items-center justify-between py-4 border-y border-black/10">
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className={`text-2xl sm:text-3xl font-serif font-semibold tracking-wide ${product.originalPrice && product.originalPrice > product.price ? "text-[#D71920]" : "text-black"}`}>
                    {formatPKR(product.price)}
                  </span>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <>
                      <span className="text-sm text-neutral-400 line-through">
                        {formatPKR(product.originalPrice)}
                      </span>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#D71920]">
                        Save {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                      </span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-1.5 text-xs text-black">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < Math.round(product.rating) ? "fill-black text-black" : "text-black/25"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-semibold text-black ml-1">{product.rating}</span>
                  <span className="text-neutral-500">({product.reviewsCount})</span>
                </div>
              </div>

              {/* Color / Edition Selection */}
              {product.colors.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-neutral-600 uppercase tracking-wider text-[11px]">
                      Edition / Color:
                    </span>
                    <span className="text-black font-medium">{selectedColor}</span>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {product.colors.map((c, idx) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => handleSelectColor(c.name, idx)}
                        className={`flex items-center gap-2 px-3.5 py-2 border text-xs transition-all ${
                          selectedColor === c.name
                            ? "border-black bg-black/5 text-black"
                            : "border-black/15 bg-[#F5F5F5] text-neutral-600 hover:text-black hover:border-black/30"
                        }`}
                      >
                        <span
                          className="w-3 h-3 border border-black/30 flex-shrink-0"
                          style={{ backgroundColor: c.hex }}
                        />
                        <span>{c.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Size Selection */}
              <div className="space-y-2.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-neutral-600 uppercase tracking-wider text-[11px]">
                    Select Size:
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsSizeGuideOpen(true)}
                    className="text-black hover:text-neutral-600 underline underline-offset-4 text-[11px] uppercase tracking-wider"
                  >
                    Size Guide →
                  </button>
                </div>
                <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
                  {product.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`py-2.5 border text-xs font-semibold uppercase tracking-wider transition-all text-center ${
                        selectedSize === sz
                          ? "bg-black text-white border-black"
                          : "bg-[#F5F5F5] border-black/15 text-neutral-700 hover:border-black/40 hover:text-black"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
                {selectedSize === "Custom" && (
                  <p className="text-[11px] text-neutral-700 bg-[#F5F5F5] border border-black/20 p-3">
                    Custom order selected: Our tailor will coordinate with you via WhatsApp (+92 370 0349146) after ordering to confirm your measurements.
                  </p>
                )}
              </div>

              {/* Quantity */}
              <div className="flex items-center gap-4 pt-1">
                <span className="text-[11px] uppercase tracking-wider text-neutral-600">Quantity:</span>
                <div className="flex items-center border border-black/20 bg-[#F5F5F5]">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="text-neutral-600 hover:text-black px-3.5 py-2 text-sm transition-colors"
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <span className="text-xs font-semibold px-4">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    className="text-neutral-600 hover:text-black px-3.5 py-2 text-sm transition-colors"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Purchase Buttons: Add to Cart + Buy Now */}
              <div className="space-y-3 pt-2">
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={!product.inStock}
                    className={`flex-1 py-4 text-xs uppercase tracking-[0.22em] font-semibold transition-all flex items-center justify-center gap-2 border ${
                      !product.inStock
                        ? "bg-neutral-200 text-neutral-500 border-black/10 cursor-not-allowed"
                        : added
                        ? "bg-neutral-800 text-white border-black"
                        : "bg-black text-white border-black hover:bg-neutral-800"
                    }`}
                  >
                    {added ? (
                      <>
                        <Check className="w-4 h-4" /> Added to Cart
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" /> Add to Cart • {formatPKR(product.price * quantity)}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    className={`px-4 border transition-colors ${
                      isFavorited
                        ? "bg-black text-white border-black"
                        : "border-black/20 text-black hover:border-black"
                    }`}
                    title="Save to Wishlist"
                    aria-label="Wishlist"
                  >
                    <Heart className={`w-4 h-4 ${isFavorited ? "fill-current" : ""}`} />
                  </button>

                  <button
                    type="button"
                    onClick={handleShare}
                    className="px-4 border border-black/20 text-black hover:border-black transition-colors"
                    title="Share Product"
                    aria-label="Share"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={!product.inStock}
                  className="w-full py-3.5 border border-black/30 bg-[#F5F5F5] text-black hover:bg-black hover:text-white text-xs uppercase tracking-[0.22em] font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Zap className="w-4 h-4" />
                  <span>Buy Now — Checkout ({formatPKR(product.price * quantity)})</span>
                </button>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-black/10 text-[11px] text-neutral-700">
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-black flex-shrink-0" />
                  <span>PKR 250–350 Express Shipping</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-black flex-shrink-0" />
                  <span>Cash on Delivery Nationwide</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-black flex-shrink-0" />
                  <span>Authentic SPOGMAI Quality</span>
                </div>
                <div className="flex items-center gap-2">
                  <RotateCcw className="w-4 h-4 text-black flex-shrink-0" />
                  <span>14-Day Size Exchange</span>
                </div>
              </div>
            </div>

            {/* Information Tabs: Product Details, Care, Shipping */}
            <div className="pt-6 border-t border-black/10">
              <div className="flex gap-6 border-b border-black/10 pb-3 text-xs uppercase tracking-[0.18em]">
                <button
                  type="button"
                  onClick={() => setActiveTab("details")}
                  className={`pb-1 transition-colors relative ${
                    activeTab === "details" ? "text-black font-semibold" : "text-neutral-500 hover:text-black"
                  }`}
                >
                  Product Details
                  {activeTab === "details" && (
                    <span className="absolute bottom-0 left-0 w-full h-[1.5px] bg-black" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("fabric")}
                  className={`pb-1 transition-colors relative ${
                    activeTab === "fabric" ? "text-black font-semibold" : "text-neutral-500 hover:text-black"
                  }`}
                >
                  Care & Finish
                  {activeTab === "fabric" && (
                    <span className="absolute bottom-0 left-0 w-full h-[1.5px] bg-black" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("shipping")}
                  className={`pb-1 transition-colors relative ${
                    activeTab === "shipping" ? "text-black font-semibold" : "text-neutral-500 hover:text-black"
                  }`}
                >
                  Shipping Info
                  {activeTab === "shipping" && (
                    <span className="absolute bottom-0 left-0 w-full h-[1.5px] bg-black" />
                  )}
                </button>
              </div>

              <div className="pt-4 text-xs text-neutral-700 leading-relaxed">
                {activeTab === "details" && (
                  <div className="space-y-3">
                    <p>{product.description}</p>
                    <ul className="list-disc pl-4 space-y-1.5 text-neutral-600">
                      {product.details.map((detail, idx) => (
                        <li key={idx}>{detail}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeTab === "fabric" && (
                  <div className="space-y-3">
                    <p>
                      <strong className="text-black">Construction:</strong> {product.fabric}
                    </p>
                    <p className="font-semibold text-black">Care Instructions:</p>
                    <ul className="list-disc pl-4 space-y-1.5 text-neutral-600">
                      {product.careInstructions.map((c, idx) => (
                        <li key={idx}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeTab === "shipping" && (
                  <div className="space-y-2.5 text-neutral-700">
                    <p>
                      <strong className="text-black">Major Cities (Karachi, Lahore, Islamabad, Rawalpindi):</strong>{" "}
                      {formatPKR(250)} — 1 to 2 business days express dispatch.
                    </p>
                    <p>
                      <strong className="text-black">Nationwide Pakistan:</strong> {formatPKR(350)} — 2 to 4 business days via verified courier.
                    </p>
                    <p>
                      <strong className="text-black">Complimentary Shipping:</strong> Free express shipping on orders above {formatPKR(10000)}.
                    </p>
                    <p>
                      <strong className="text-black">Payment Options:</strong> Cash on Delivery (COD), JazzCash, and Easypaisa.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Complete The Look */}
        <CompleteTheLook currentProduct={product} allProducts={allProducts} />

        {/* Client Reviews */}
        <ProductReviews productId={product.id} productName={product.name} />

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 pt-16 border-t border-black/10">
            <div className="flex justify-between items-end mb-10">
              <div>
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#777777] font-mono">
                  Curated Selection
                </span>
                <h2 className="text-2xl sm:text-3xl font-serif font-light text-black mt-1">
                  Related Products
                </h2>
              </div>
              <Link
                href="/shop"
                className="text-xs uppercase tracking-[0.2em] text-neutral-700 hover:text-black border-b border-black/25 pb-0.5"
              >
                View All
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        <SizeGuideModal
          isOpen={isSizeGuideOpen}
          onClose={() => setIsSizeGuideOpen(false)}
          category={product.category}
        />
      </div>
    </div>
  );
}
