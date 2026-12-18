"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { COLLECTIONS, CATEGORIES } from "@/data/products";
import { Product } from "@/types";
import { ProductCard } from "@/components/product/ProductCard";
import { BRAND_INFO } from "@/lib/constants/store";
import { formatPKR } from "@/utils/format";
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  Scissors,
  RotateCcw,
  ChevronRight,
  MapPin,
  Phone,
  MessageCircle,
  ArrowUpRight,
} from "lucide-react";

const HERO_SLIDES = [
  {
    src: "/images/products/tracksuit-woodland-camo.jpg",
    alt: "SPOGMAI Signature Men's Tracksuit in Woodland Camo",
    label: "Men's Tracksuit",
    href: "/shop?category=Men%27s+Tracksuit",
  },
  {
    src: "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?q=80&w=1400&auto=format&fit=crop",
    alt: "SPOGMAI Traditional Menswear & Prince Coat",
    label: "Traditional Menswear",
    href: "/shop?category=Traditional+Menswear",
  },
  {
    src: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=1400&auto=format&fit=crop",
    alt: "SPOGMAI Formal Wear & Tailored Suiting",
    label: "Formal Wear",
    href: "/shop?category=Formal+Wear",
  },
  {
    src: "/images/products/tracksuit-charcoal-wash.jpg",
    alt: "SPOGMAI Men's Tracksuit in Acid Charcoal",
    label: "Premium Casualwear",
    href: "/shop?category=Premium+Casualwear",
  },
  {
    src: "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?q=80&w=1400&auto=format&fit=crop",
    alt: "SPOGMAI Everyday Essentials & Linen Kurtas",
    label: "Everyday Essentials",
    href: "/shop?category=Everyday+Essentials",
  },
  {
    src: "https://images.unsplash.com/photo-1534030347209-467a5b0ad3e6?q=80&w=1400&auto=format&fit=crop",
    alt: "SPOGMAI Modern Classics & Menswear Layering",
    label: "Modern Classics",
    href: "/shop?category=Modern+Classics",
  },
];

const CATEGORY_THUMBNAILS: Record<string, string> = {
  "Men's Tracksuit": "/images/products/tracksuit-woodland-camo.jpg",
  "Traditional Menswear":
    "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?q=80&w=800&auto=format&fit=crop",
  "Formal Wear":
    "https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=800&auto=format&fit=crop",
  "Modern Classics":
    "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=800&auto=format&fit=crop",
  "Everyday Essentials":
    "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?q=80&w=800&auto=format&fit=crop",
  "Premium Casualwear":
    "https://images.unsplash.com/photo-1534030347209-467a5b0ad3e6?q=80&w=800&auto=format&fit=crop",
  Accessories:
    "https://images.unsplash.com/photo-1504593811423-6dd665756598?q=80&w=800&auto=format&fit=crop",
};

export function HomeClient({ products }: { products: Product[] }) {
  const [activeSlide, setActiveSlide] = useState(0);

  // 6 images * 5 seconds = 30-second continuous loop
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const newArrivals = products.filter((p) => p.isNewArrival);
  const bestSellers = products.filter((p) => p.isBestSeller);
  const featuredProducts = products.filter((p) => p.isFeatured);
  const saleProducts = products.filter(
    (p) => p.originalPrice && p.originalPrice > p.price
  );

  // Combine canonical CATEGORIES with any dynamic categories from products
  const categoryNames = Array.from(
    new Set([
      ...CATEGORIES.filter((c) => c !== "All"),
      ...products.map((p) => p.category).filter(Boolean),
    ])
  );

  return (
    <div className="bg-white text-black">
      {/* =====================================================================
          1. HERO SECTION — 6-Image / 30-Second Men's Fashion Slideshow
         ===================================================================== */}
      <section className="border-b border-neutral-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left: Clean Brand Statement & CTAs */}
            <div className="lg:col-span-6 space-y-5 order-2 lg:order-1">
              <div className="inline-flex items-center gap-2 border border-neutral-300 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-neutral-700">
                <span>Karachi Flagship &amp; Online</span>
                <span className="w-1 h-1 rounded-full bg-[#D71920]" />
                <span>Cash on Delivery</span>
              </div>

              <div className="space-y-2">
                <p className="text-xs uppercase tracking-[0.3em] text-neutral-500 font-semibold">
                  {BRAND_INFO.name}
                </p>
                <h1 className="text-4xl sm:text-5xl lg:text-7xl font-serif font-normal tracking-tight uppercase text-black leading-[1.02]">
                  WEAR THE <span className="italic">LEGACY.</span>
                </h1>
              </div>

              <p className="text-sm sm:text-base text-neutral-600 max-w-md leading-relaxed">
                Pakistani men&apos;s wear built for everyday comfort and sharp occasions — from signature tracksuits to tailored formalwear.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Link
                  href="/shop"
                  className="px-7 py-3.5 bg-black text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-neutral-800 transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span>SHOP NOW</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/collections"
                  className="px-7 py-3.5 border border-black text-black text-xs font-semibold uppercase tracking-[0.2em] hover:bg-black hover:text-white transition-colors inline-flex items-center justify-center"
                >
                  <span>EXPLORE COLLECTION</span>
                </Link>
              </div>

              <div className="pt-4 border-t border-neutral-200 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-neutral-600">
                <span className="font-medium text-black">Starting from {formatPKR(3500)}</span>
                <span className="text-neutral-300">|</span>
                <span>Free Shipping over {formatPKR(BRAND_INFO.shipping.freeThreshold)}</span>
                <span className="text-neutral-300">|</span>
                <span>Nationwide Pakistan</span>
              </div>
            </div>

            {/* Right: 6-Image Rotating Showcase (5s per slide = 30s loop) */}
            <div className="lg:col-span-6 order-1 lg:order-2">
              <div className="relative w-full aspect-[4/5] sm:aspect-[5/6] max-h-[600px] bg-neutral-100 overflow-hidden border border-neutral-200">
                {HERO_SLIDES.map((slide, idx) => {
                  const isActive = idx === activeSlide;
                  return (
                    <Link
                      key={slide.src}
                      href={slide.href}
                      aria-hidden={!isActive}
                      tabIndex={isActive ? 0 : -1}
                      className={`absolute inset-0 block transition-opacity duration-1000 ease-in-out ${
                        isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                      }`}
                    >
                      <Image
                        src={slide.src}
                        alt={slide.alt}
                        fill
                        priority={idx === 0}
                        loading={idx === 0 ? "eager" : "lazy"}
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover object-top"
                      />
                    </Link>
                  );
                })}

                {/* Subtle Bottom Bar with Category Label & Slide Dots */}
                <div className="absolute bottom-0 inset-x-0 z-20 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-4 sm:p-5 flex items-end justify-between gap-4">
                  <Link
                    href={HERO_SLIDES[activeSlide].href}
                    className="text-white hover:underline underline-offset-4"
                  >
                    <span className="block text-[10px] uppercase tracking-[0.2em] text-neutral-300">
                      0{activeSlide + 1} / 0{HERO_SLIDES.length}
                    </span>
                    <span className="text-sm sm:text-base font-medium tracking-wide">
                      {HERO_SLIDES[activeSlide].label}
                    </span>
                  </Link>

                  <div className="flex items-center gap-1.5" role="tablist" aria-label="Hero slides">
                    {HERO_SLIDES.map((slide, idx) => (
                      <button
                        key={slide.label}
                        type="button"
                        role="tab"
                        aria-selected={idx === activeSlide}
                        aria-label={`Show slide ${idx + 1}: ${slide.label}`}
                        onClick={() => setActiveSlide(idx)}
                        className={`h-1.5 transition-all duration-300 ${
                          idx === activeSlide
                            ? "w-6 bg-white"
                            : "w-2 bg-white/45 hover:bg-white/80"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. SHOP BY CATEGORY — Quick Access
         ===================================================================== */}
      <section className="py-12 sm:py-16 border-b border-neutral-200 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-6 sm:mb-8 gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-500 font-semibold">
                Browse Categories
              </p>
              <h2 className="text-2xl sm:text-3xl font-serif font-normal text-black mt-1">
                Shop by Category
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-xs uppercase tracking-[0.16em] font-semibold text-black hover:text-neutral-600 inline-flex items-center gap-1"
            >
              <span>All Products</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {categoryNames.map((cat) => {
              const count = products.filter((p) => p.category === cat).length;
              const thumb =
                CATEGORY_THUMBNAILS[cat] ||
                products.find((p) => p.category === cat)?.images[0] ||
                COLLECTIONS[0].image;
              return (
                <Link
                  key={cat}
                  href={`/shop?category=${encodeURIComponent(cat)}`}
                  className="group relative aspect-[4/3] overflow-hidden bg-neutral-200 border border-neutral-200 hover:border-black transition-colors"
                >
                  <Image
                    src={thumb}
                    alt={cat}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <h3 className="text-sm sm:text-base font-medium leading-tight">
                      {cat}
                    </h3>
                    <p className="text-[11px] text-neutral-300 mt-0.5">
                      {count} {count === 1 ? "Item" : "Items"}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. NEW ARRIVALS
         ===================================================================== */}
      {newArrivals.length > 0 && (
        <section className="py-12 sm:py-16 border-b border-neutral-200 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-6 sm:mb-8 gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-500 font-semibold">
                  Just Dropped
                </p>
                <h2 className="text-2xl sm:text-3xl font-serif font-normal text-black mt-1">
                  New Arrivals
                </h2>
              </div>
              <Link
                href="/shop?filter=new"
                className="text-xs uppercase tracking-[0.16em] font-semibold text-black hover:text-neutral-600 inline-flex items-center gap-1"
              >
                <span>View All</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {newArrivals.slice(0, 4).map((product, idx) => (
                <ProductCard key={product.id} product={product} priority={idx < 2} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          4. BEST SELLERS
         ===================================================================== */}
      {bestSellers.length > 0 && (
        <section className="py-12 sm:py-16 border-b border-neutral-200 bg-neutral-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-6 sm:mb-8 gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-500 font-semibold">
                  Customer Favorites
                </p>
                <h2 className="text-2xl sm:text-3xl font-serif font-normal text-black mt-1">
                  Best Sellers
                </h2>
              </div>
              <Link
                href="/shop?filter=bestsellers"
                className="text-xs uppercase tracking-[0.16em] font-semibold text-black hover:text-neutral-600 inline-flex items-center gap-1"
              >
                <span>View All</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {bestSellers.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          5. FEATURED PRODUCTS
         ===================================================================== */}
      {featuredProducts.length > 0 && (
        <section className="py-12 sm:py-16 border-b border-neutral-200 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-6 sm:mb-8 gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-500 font-semibold">
                  Signature Selection
                </p>
                <h2 className="text-2xl sm:text-3xl font-serif font-normal text-black mt-1">
                  Featured Menswear
                </h2>
              </div>
              <Link
                href="/shop"
                className="text-xs uppercase tracking-[0.16em] font-semibold text-black hover:text-neutral-600 inline-flex items-center gap-1"
              >
                <span>Shop All</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {featuredProducts.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          6. SALE / PROMOTIONAL SECTION (Dynamic from existing originalPrice)
         ===================================================================== */}
      {saleProducts.length > 0 && (
        <section className="py-12 sm:py-16 border-b border-neutral-200 bg-neutral-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-6 sm:mb-8 gap-4">
              <div>
                <span className="inline-block px-2.5 py-0.5 bg-[#D71920] text-white text-[10px] font-bold uppercase tracking-[0.2em] mb-2">
                  Limited Offer
                </span>
                <h2 className="text-2xl sm:text-3xl font-serif font-normal text-black">
                  Seasonal Sale
                </h2>
              </div>
              <Link
                href="/shop?filter=sale"
                className="text-xs uppercase tracking-[0.16em] font-semibold text-[#D71920] hover:underline inline-flex items-center gap-1"
              >
                <span>Shop All Sale</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {saleProducts.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          7. BRAND INTRODUCTION & TRUST PILLARS
         ===================================================================== */}
      <section className="py-12 sm:py-16 border-b border-neutral-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-500 font-semibold">
              About SPOGMAI
            </p>
            <h2 className="text-2xl sm:text-3xl font-serif font-normal text-black mt-1">
              Crafted for Pakistani Men. Built to Last.
            </h2>
            <p className="text-sm text-neutral-600 mt-3 leading-relaxed">
              SPOGMAI brings together everyday comfort and sharp tailoring under one roof — offering honest pricing in PKR, nationwide Cash on Delivery, and in-store shopping at our Karachi boutique.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="border-l-2 border-black pl-4 space-y-1.5">
              <Truck className="w-5 h-5 text-black" />
              <h3 className="text-sm font-semibold text-black">Cash on Delivery</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Pay on delivery anywhere in Pakistan. Free shipping on orders over {formatPKR(BRAND_INFO.shipping.freeThreshold)}.
              </p>
            </div>

            <div className="border-l-2 border-black pl-4 space-y-1.5">
              <ShieldCheck className="w-5 h-5 text-black" />
              <h3 className="text-sm font-semibold text-black">Quality Inspected</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Every piece is checked at our Karachi store before dispatch with real product photography.
              </p>
            </div>

            <div className="border-l-2 border-black pl-4 space-y-1.5">
              <Scissors className="w-5 h-5 text-black" />
              <h3 className="text-sm font-semibold text-black">Tailored Fit</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Consistent sizing from S to XXL across tracksuits, kurtas, trousers, and formalwear.
              </p>
            </div>

            <div className="border-l-2 border-black pl-4 space-y-1.5">
              <RotateCcw className="w-5 h-5 text-black" />
              <h3 className="text-sm font-semibold text-black">14-Day Exchange</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Easy size exchanges and direct WhatsApp support on {BRAND_INFO.phoneInternational}.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          8. PHYSICAL STORE INFORMATION & SOCIAL MEDIA
         ===================================================================== */}
      <section className="py-12 sm:py-16 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white border border-neutral-200 p-6 sm:p-10">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#D71920] font-bold">
                Visit Our Physical Store
              </p>
              <h2 className="text-2xl sm:text-3xl font-serif font-normal text-black">
                {BRAND_INFO.address.mall} — Karachi
              </h2>
              <p className="text-sm text-neutral-700 leading-relaxed flex items-start gap-2">
                <MapPin className="w-4 h-4 text-black flex-shrink-0 mt-1" />
                <span>{BRAND_INFO.address.full}</span>
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={BRAND_INFO.address.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 bg-black text-white text-xs font-semibold uppercase tracking-[0.16em] hover:bg-neutral-800 transition-colors inline-flex items-center gap-2"
                >
                  <span>Get Directions</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>

                <a
                  href={BRAND_INFO.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 border border-black text-black text-xs font-semibold uppercase tracking-[0.16em] hover:bg-black hover:text-white transition-colors inline-flex items-center gap-2"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp Order</span>
                </a>

                <a
                  href={`tel:${BRAND_INFO.phoneRaw}`}
                  className="px-5 py-3 border border-neutral-300 text-neutral-800 text-xs font-medium hover:border-black transition-colors inline-flex items-center gap-2"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{BRAND_INFO.phoneRaw}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 lg:border-l lg:border-neutral-200 lg:pl-8 space-y-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-500 font-semibold">
                Follow SPOGMAI
              </p>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Stay updated on new arrivals, restocks, and styling looks from our Karachi store.
              </p>
              <div className="flex flex-col space-y-2.5 text-sm">
                <a
                  href={BRAND_INFO.socials.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between py-2.5 px-4 border border-neutral-200 hover:border-black transition-colors"
                >
                  <span className="font-medium">Instagram (@spogmai.store)</span>
                  <ArrowUpRight className="w-4 h-4 text-neutral-500" />
                </a>
                <a
                  href={BRAND_INFO.socials.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between py-2.5 px-4 border border-neutral-200 hover:border-black transition-colors"
                >
                  <span className="font-medium">Facebook (SPOGMAI)</span>
                  <ArrowUpRight className="w-4 h-4 text-neutral-500" />
                </a>
                <a
                  href={BRAND_INFO.socials.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between py-2.5 px-4 border border-neutral-200 hover:border-black transition-colors"
                >
                  <span className="font-medium">TikTok (@spogmai.store)</span>
                  <ArrowUpRight className="w-4 h-4 text-neutral-500" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
