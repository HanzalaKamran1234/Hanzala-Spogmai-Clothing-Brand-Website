"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, MessageCircle, Phone, MapPin, Mail } from "lucide-react";
import { BRAND_INFO } from "@/lib/constants/store";
import { CATEGORIES } from "@/data/products";

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const googleMapsUrl = BRAND_INFO.address.googleMapsUrl;
  const categoryList = CATEGORIES.filter((c) => c !== "All");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      try {
        await fetch("/api/newsletter", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
      } catch {}
      setSubscribed(true);
      setEmail("");
    }
  };

  return (
    <footer className="bg-white border-t border-neutral-200 text-black pt-14 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Row: Brand Identity + Newsletter */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-neutral-200">
          <div className="lg:col-span-5 space-y-3">
            <h3 className="text-2xl font-serif uppercase tracking-[0.24em] font-bold text-black">
              {BRAND_INFO.name}
            </h3>
            <p className="text-[11px] uppercase tracking-[0.24em] text-neutral-600 font-semibold">
              {BRAND_INFO.slogan}
            </p>
            <p className="text-xs text-neutral-600 max-w-md leading-relaxed">
              Pakistani men&apos;s clothing — from everyday tracksuits and linen kurtas to tailored formal wear. Shop online with Cash on Delivery nationwide or visit our Karachi store.
            </p>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs uppercase tracking-[0.18em] text-neutral-700 font-semibold mb-2">
              Get New Arrivals & Store Updates
            </p>
            <form onSubmit={handleSubscribe}>
              {subscribed ? (
                <div className="border border-neutral-300 bg-neutral-50 px-4 py-3 text-xs text-neutral-800">
                  Thank you for subscribing to SPOGMAI updates.
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    required
                    className="flex-1 bg-neutral-50 border border-neutral-300 px-4 py-3 text-xs text-black placeholder-neutral-500 focus:outline-none focus:border-black transition-colors"
                  />
                  <button
                    type="submit"
                    className="px-7 py-3 bg-black text-white font-semibold text-xs uppercase tracking-[0.18em] hover:bg-neutral-800 transition-colors"
                  >
                    Subscribe
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Main Footer Links Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-10 border-b border-neutral-200 text-xs">
          {/* Shop & Categories */}
          <div className="space-y-3">
            <h5 className="text-[11px] uppercase tracking-[0.18em] text-black font-semibold">
              Shop
            </h5>
            <ul className="space-y-2 text-neutral-600">
              <li>
                <Link href="/shop" className="hover:text-black transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/shop?filter=new" className="hover:text-black transition-colors">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/shop?filter=bestsellers" className="hover:text-black transition-colors">
                  Best Sellers
                </Link>
              </li>
              <li>
                <Link href="/shop?filter=sale" className="text-[#D71920] font-medium hover:underline">
                  Sale
                </Link>
              </li>
              {categoryList.slice(0, 4).map((cat) => (
                <li key={cat}>
                  <Link
                    href={`/shop?category=${encodeURIComponent(cat)}`}
                    className="hover:text-black transition-colors"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care */}
          <div className="space-y-3">
            <h5 className="text-[11px] uppercase tracking-[0.18em] text-black font-semibold">
              Customer Care
            </h5>
            <ul className="space-y-2 text-neutral-600">
              <li>
                <Link href="/track" className="hover:text-black transition-colors">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/size-guide" className="hover:text-black transition-colors">
                  Size Guide
                </Link>
              </li>
              <li>
                <Link href="/shipping" className="hover:text-black transition-colors">
                  Shipping & Delivery
                </Link>
              </li>
              <li>
                <Link href="/returns/request" className="hover:text-black transition-colors">
                  Returns & Exchange
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-black transition-colors">
                  FAQs
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-black transition-colors">
                  Wishlist
                </Link>
              </li>
            </ul>
          </div>

          {/* About & Brand */}
          <div className="space-y-3">
            <h5 className="text-[11px] uppercase tracking-[0.18em] text-black font-semibold">
              Spogmai
            </h5>
            <ul className="space-y-2 text-neutral-600">
              <li>
                <Link href="/about" className="hover:text-black transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/collections" className="hover:text-black transition-colors">
                  Collections
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-black transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-black transition-colors">
                  My Account
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-neutral-500 hover:text-black transition-colors">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Store Location & Socials */}
          <div className="space-y-3">
            <h5 className="text-[11px] uppercase tracking-[0.18em] text-black font-semibold">
              Karachi Store & Contact
            </h5>
            <ul className="space-y-2.5 text-neutral-600">
              <li>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-black transition-colors flex items-start gap-1.5 leading-relaxed"
                >
                  <MapPin className="w-3.5 h-3.5 text-black flex-shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-black block">{BRAND_INFO.address.mall}</strong>
                    {BRAND_INFO.address.street}, {BRAND_INFO.address.landmark},{" "}
                    {BRAND_INFO.address.unit}
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={BRAND_INFO.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-black hover:underline"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp: {BRAND_INFO.phoneInternational}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${BRAND_INFO.phoneRaw}`}
                  className="flex items-center gap-1.5 hover:text-black transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{BRAND_INFO.phoneRaw}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${BRAND_INFO.email}`}
                  className="flex items-center gap-1.5 hover:text-black transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{BRAND_INFO.email}</span>
                </a>
              </li>
              <li className="pt-2 border-t border-neutral-200 flex items-center gap-4">
                <a
                  href={BRAND_INFO.socials.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="SPOGMAI Instagram"
                  className="text-neutral-700 hover:text-black inline-flex items-center gap-1 transition-colors"
                >
                  <span>Instagram</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
                <a
                  href={BRAND_INFO.socials.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="SPOGMAI Facebook"
                  className="text-neutral-700 hover:text-black inline-flex items-center gap-1 transition-colors"
                >
                  <span>Facebook</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
                <a
                  href={BRAND_INFO.socials.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="SPOGMAI TikTok"
                  className="text-neutral-700 hover:text-black inline-flex items-center gap-1 transition-colors"
                >
                  <span>TikTok</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-neutral-500">
          <p>
            © {new Date().getFullYear()} {BRAND_INFO.name} — WEAR THE LEGACY. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="hover:text-black transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-black transition-colors">
              Terms & Conditions
            </Link>
            <a
              href={BRAND_INFO.website}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-black transition-colors"
            >
              spogmai.store
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
