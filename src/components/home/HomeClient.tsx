"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { COLLECTIONS } from "@/data/products";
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
  ArrowUpRight,
} from "lucide-react";

export function HomeClient({ products }: { products: Product[] }) {
  const tracksuit = products.find((p) => p.sku === "SPOG-TS-01" || p.id === "spog-ts01") || products[0];
  const newArrivals = products.filter((p) => p.isNewArrival);
  const bestSellers = products.filter((p) => p.isBestSeller && (!tracksuit || p.id !== tracksuit.id));

  return (
    <div className="relative overflow-hidden bg-[#FFFFFF] text-[#000000]">
      {/* =========================================================================
          HERO SECTION — Luxury Monochrome Editorial Presentation
          ========================================================================= */}
      <section className="relative min-h-[calc(100dvh-96px)] flex items-center py-14 lg:py-20 overflow-hidden border-b border-black/10 bg-[#FFFFFF]">
        <div className="container mx-auto px-6 md:px-8 relative z-10 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left Column: Typography, Tagline, Primary/Secondary Minimal CTAs */}
            <div className="lg:col-span-7 space-y-7">
              <div className="inline-flex items-center space-x-3 border border-black/20 px-4 py-1.5 text-[10px] uppercase tracking-[0.28em] text-neutral-700">
                <span>SPOGMAI ATELIER</span>
                <span className="w-1 h-1 bg-black" />
                <span>FLAGSHIP KARACHI</span>
              </div>

              <div className="space-y-3">
                <p className="text-xs uppercase tracking-[0.4em] text-[#777777] font-medium">
                  {BRAND_INFO.name} — NEW SEASON DROP
                </p>
                <h1 className="text-5xl sm:text-6xl md:text-8xl font-serif font-light leading-[0.98] tracking-tight uppercase text-black">
                  WEAR THE <br />
                  <span className="font-normal italic">LEGACY.</span>
                </h1>
              </div>

              <p className="text-base md:text-lg text-neutral-600 max-w-lg leading-relaxed font-light">
                Refined men&apos;s fashion engineered for modern distinction. Introducing the{" "}
                <span className="text-black font-normal">SPOGMAI Signature Men&apos;s Tracksuit</span>{" "}
                at <span className="text-black font-semibold">{formatPKR(3500)}</span> alongside our curated tailoring archive.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Link
                  href={`/product/${tracksuit ? (tracksuit.slug || tracksuit.id) : "spog-ts01"}`}
                  className="px-8 py-4 bg-black text-white text-xs font-semibold uppercase tracking-[0.22em] hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2.5"
                >
                  <span>SHOP TRACKSUIT • {formatPKR(3500)}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                <Link
                  href="/shop"
                  className="px-8 py-4 border border-black/30 text-black text-xs font-medium uppercase tracking-[0.22em] hover:bg-black hover:text-white transition-colors flex items-center justify-center"
                >
                  <span>EXPLORE ALL MENSWEAR</span>
                </Link>
              </div>

              {/* Official Boutique Address & Nationwide COD */}
              <div className="pt-6 border-t border-black/10 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5 text-xs text-neutral-600">
                <a
                  href={BRAND_INFO.address.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start sm:items-center gap-2 hover:text-black transition-colors group"
                >
                  <MapPin className="w-3.5 h-3.5 text-black flex-shrink-0 mt-0.5 sm:mt-0" />
                  <span className="underline underline-offset-4 leading-relaxed">
                    {BRAND_INFO.address.full}
                  </span>
                </a>
                <span className="hidden sm:inline text-neutral-400">•</span>
                <span className="whitespace-nowrap text-neutral-700">Cash on Delivery Nationwide</span>
              </div>
            </div>

            {/* Right Column: Real Tracksuit Studio Showcase */}
            <div className="lg:col-span-5 relative flex items-center justify-center">
              <Link
                href={`/product/${tracksuit.id}`}
                className="group relative z-10 border border-black/15 w-full max-w-[min(27rem,92vw)] mx-auto aspect-[4/5] bg-neutral-100 overflow-hidden shadow-2xl block"
              >
                <Image
                  src={tracksuit.images[0]}
                  alt={tracksuit.name}
                  fill
                  priority
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  sizes="(max-width: 768px) 100vw, 440px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent pointer-events-none" />

                <div className="absolute bottom-4 left-4 right-4 p-4 bg-black/85 backdrop-blur-md border border-white/15 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.25em] text-neutral-400">
                      New Arrival • 4 Editions
                    </div>
                    <div className="font-serif text-white tracking-wider uppercase text-sm mt-0.5">
                      {tracksuit.name}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-sm font-semibold text-white">
                      {formatPKR(tracksuit.price)}
                    </div>
                    <div className="text-[10px] uppercase tracking-widest text-neutral-400 group-hover:text-white transition-colors">
                      View →
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          EDITORIAL CAMPAIGN — MEN'S TRACKSUIT 4-ANGLE GALLERY SPOTLIGHT
          ========================================================================= */}
      <section className="py-20 lg:py-24 border-b border-black/10 bg-[#F5F5F5]">
        <div className="container mx-auto px-6 md:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div className="space-y-2">
              <span className="text-[10px] uppercase tracking-[0.35em] text-[#777777] font-mono">
                Featured Drop • Accessible Luxury
              </span>
              <h2 className="text-3xl sm:text-5xl font-serif font-light text-black tracking-tight">
                {tracksuit.name}
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 max-w-xl font-light">
                Four signature tonal editions photographed in our studio. Matching hooded pullover and cuffed jogger silhouette at a fixed price of{" "}
                <strong className="text-black font-medium">{formatPKR(tracksuit.price)}</strong>.
              </p>
            </div>

            <Link
              href={`/product/${tracksuit.id}`}
              className="px-7 py-3.5 bg-black text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-neutral-800 transition-colors inline-flex items-center gap-2 self-start md:self-auto"
            >
              <span>Shop Tracksuit • {formatPKR(tracksuit.price)}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {tracksuit.images.map((img, idx) => {
              const colorLabel = tracksuit.colors[idx]?.name || `View ${idx + 1}`;
              return (
                <Link
                  key={img}
                  href={`/product/${tracksuit.id}`}
                  className="group relative aspect-[4/5] bg-neutral-200 border border-black/10 hover:border-black/40 overflow-hidden transition-all"
                >
                  <Image
                    src={img}
                    alt={`${tracksuit.name} — ${colorLabel}`}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 768px) 50vw, 25vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px]">
                    <span className="uppercase tracking-[0.2em] text-white font-medium">
                      {colorLabel}
                    </span>
                    <span className="text-neutral-200 font-mono">
                      {formatPKR(tracksuit.price)}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          NEW ARRIVALS SHOWCASE
          ========================================================================= */}
      <section className="py-20 lg:py-24 border-b border-black/10 bg-[#FFFFFF]">
        <div className="container mx-auto px-6 md:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-[10px] uppercase tracking-[0.3em] text-[#777777] font-mono">
                Latest Atelier Releases
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-light text-black mt-1">
                New Arrivals
              </h2>
            </div>
            <Link
              href="/shop?filter=new"
              className="text-xs uppercase tracking-[0.2em] text-neutral-700 hover:text-black flex items-center gap-1.5"
            >
              <span>View New Arrivals</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          FEATURED COLLECTIONS GRID
          ========================================================================= */}
      <section className="py-20 lg:py-24 border-b border-black/10 bg-[#F5F5F5]">
        <div className="container mx-auto px-6 md:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-[10px] uppercase tracking-[0.3em] text-[#777777] font-mono">
                Curated Categories
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-light text-black mt-1">
                Fashion Collections
              </h2>
            </div>
            <Link
              href="/collections"
              className="text-xs uppercase tracking-[0.2em] text-neutral-700 hover:text-black flex items-center gap-1.5"
            >
              <span>View All Collections</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {COLLECTIONS.slice(0, 3).map((col) => (
              <Link
                key={col.id}
                href={`/collections/${col.slug}`}
                className="group relative aspect-[4/5] overflow-hidden bg-neutral-200 border border-black/10 hover:border-black/35 flex flex-col justify-end p-6 transition-colors"
              >
                <Image
                  src={col.image}
                  alt={col.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent pointer-events-none" />

                <div className="relative z-10 space-y-1">
                  <span className="text-[10px] uppercase tracking-[0.25em] text-neutral-300">
                    {col.subtitle}
                  </span>
                  <h3 className="text-xl font-serif text-white group-hover:text-neutral-200 transition-colors">
                    {col.title}
                  </h3>
                  <div className="pt-2 text-xs uppercase tracking-[0.2em] text-white flex items-center gap-1.5 font-medium">
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          BEST SELLERS SHOWCASE
          ========================================================================= */}
      <section className="py-20 lg:py-24 border-b border-black/10 bg-[#FFFFFF]">
        <div className="container mx-auto px-6 md:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-[10px] uppercase tracking-[0.3em] text-[#777777] font-mono">
                Atelier Signature Pieces
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-light text-black mt-1">
                Best Sellers
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-xs uppercase tracking-[0.2em] text-neutral-700 hover:text-black flex items-center gap-1.5"
            >
              <span>Explore All Garments</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestSellers.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          WHY CHOOSE SPOGMAI — BRAND PILLARS
          ========================================================================= */}
      <section className="py-20 border-b border-black/10 bg-[#F5F5F5]">
        <div className="container mx-auto px-6 md:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-3 border-l border-black/15 pl-5">
              <ShieldCheck className="w-5 h-5 text-black" />
              <h3 className="text-sm font-serif uppercase tracking-wider text-black">
                Authentic Craft
              </h3>
              <p className="text-xs text-neutral-600 leading-relaxed font-light">
                Every garment is photographed honestly and inspected at our Karachi house prior to dispatch.
              </p>
            </div>

            <div className="space-y-3 border-l border-black/15 pl-5">
              <Truck className="w-5 h-5 text-black" />
              <h3 className="text-sm font-serif uppercase tracking-wider text-black">
                Nationwide COD
              </h3>
              <p className="text-xs text-neutral-600 leading-relaxed font-light">
                Cash on Delivery across Pakistan with complimentary express shipping on orders above PKR 10,000.
              </p>
            </div>

            <div className="space-y-3 border-l border-black/15 pl-5">
              <Scissors className="w-5 h-5 text-black" />
              <h3 className="text-sm font-serif uppercase tracking-wider text-black">
                Refined Silhouette
              </h3>
              <p className="text-xs text-neutral-600 leading-relaxed font-light">
                Balanced men&apos;s grading from everyday casual tracksuits to structured formal outerwear.
              </p>
            </div>

            <div className="space-y-3 border-l border-black/15 pl-5">
              <RotateCcw className="w-5 h-5 text-black" />
              <h3 className="text-sm font-serif uppercase tracking-wider text-black">
                14-Day Exchange
              </h3>
              <p className="text-xs text-neutral-600 leading-relaxed font-light">
                Simple size exchange and WhatsApp concierge support at +92 370 0349146.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SARTORIAL MANIFESTO & PHYSICAL BOUTIQUE
          ========================================================================= */}
      <section className="py-24 border-b border-black/10 bg-[#FFFFFF]">
        <div className="container mx-auto px-6 md:px-8 max-w-4xl text-center space-y-6">
          <span className="text-[10px] uppercase tracking-[0.35em] text-[#777777] font-mono">
            Sartorial Manifesto & Flagship Boutique
          </span>
          <h2 className="text-3xl sm:text-5xl font-serif font-light text-black leading-tight">
            Crafted for Men. <br />
            Designed to Last.
          </h2>
          <p className="text-sm sm:text-base text-neutral-600 leading-relaxed font-light max-w-2xl mx-auto">
            SPOGMAI unites timeless masculine elegance with modern accessible wear. Visit our physical flagship boutique in Karachi or order nationwide online.
          </p>

          <a
            href={BRAND_INFO.address.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block border border-black/15 bg-[#F5F5F5] px-8 py-5 text-center hover:border-black/40 transition-colors group"
          >
            <div className="text-[10px] uppercase tracking-[0.28em] text-neutral-500 mb-1.5 font-mono">
              Official Store Location
            </div>
            <div className="text-xs sm:text-sm text-black font-semibold tracking-wider">
              {BRAND_INFO.address.mall}
            </div>
            <div className="text-xs text-neutral-700 mt-0.5">
              {BRAND_INFO.address.street} • {BRAND_INFO.address.landmark}
            </div>
            <div className="text-xs text-neutral-600 mt-0.5 flex items-center justify-center gap-1.5">
              <span>{BRAND_INFO.address.unit}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-black transition-colors" />
            </div>
          </a>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/about"
              className="px-8 py-3.5 bg-black text-white text-xs uppercase tracking-[0.2em] font-semibold hover:bg-neutral-800 transition-colors"
            >
              Discover Our Story
            </Link>
            <Link
              href="/contact"
              className="px-8 py-3.5 border border-black/30 text-black text-xs uppercase tracking-[0.2em] hover:bg-black hover:text-white transition-colors"
            >
              Visit Flagship Boutique
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
