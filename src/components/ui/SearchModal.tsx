"use client";

import React, { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { PRODUCTS } from "@/data/products";
import { Product } from "@/types";
import { formatPKR } from "@/utils/format";
import { Search, X, ArrowRight, Tag } from "lucide-react";

export function SearchModal() {
  const { isSearchOpen, setIsSearchOpen } = useCart();
  const [query, setQuery] = useState("");
  const [catalog, setCatalog] = useState<Product[]>(PRODUCTS);

  useEffect(() => {
    if (!isSearchOpen) return;
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => {
        if (d?.success && Array.isArray(d.products)) setCatalog(d.products);
      })
      .catch(() => {});
  }, [isSearchOpen]);

  const filteredProducts = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return catalog.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.collection.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q)
    );
  }, [query, catalog]);

  if (!isSearchOpen) return null;

  const popularSearches = ["Tracksuit", "Prince Coat", "Tuxedo Blazer", "Irish Linen", "Minimalist Polo", "Wool Trousers"];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center pt-16 sm:pt-24 px-4">
      {/* Backdrop */}
      <div
        onClick={() => setIsSearchOpen(false)}
        className="fixed inset-0 bg-black/85 backdrop-blur-md transition-opacity"
      />

      {/* Modal Container */}
      <div className="relative bg-white border border-black/15 rounded-3xl max-w-2xl w-full text-black overflow-hidden shadow-2xl z-10">
        {/* Search Input Bar */}
        <div className="p-5 border-b border-black/10 flex items-center gap-3">
          <Search className="w-5 h-5 text-black/50" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by product, fabric, collection, or style..."
            autoFocus
            className="flex-1 bg-transparent text-sm sm:text-base text-black placeholder-black/40 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="p-1 text-black/50 hover:text-black"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => setIsSearchOpen(false)}
            className="text-xs uppercase tracking-wider text-black/60 hover:text-black pl-2"
          >
            Esc
          </button>
        </div>

        {/* Popular Tags */}
        {!query && (
          <div className="p-6 space-y-3">
            <p className="text-[11px] uppercase tracking-widest text-black/50 font-semibold">
              Popular Searches
            </p>
            <div className="flex flex-wrap gap-2">
              {popularSearches.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setQuery(tag)}
                  className="px-3 py-1.5 rounded-full bg-black/5 border border-black/10 text-xs text-black/80 hover:text-black hover:bg-black/10 transition-colors flex items-center gap-1.5"
                >
                  <Tag className="w-3 h-3 text-black/40" />
                  <span>{tag}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results List */}
        {query && (
          <div className="max-h-96 overflow-y-auto p-4 space-y-3">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-12 text-black/50 text-sm">
                No matching couture or luxury pieces found for "{query}".
              </div>
            ) : (
              filteredProducts.map((p) => (
                <Link
                  key={p.id}
                  href={`/product/${p.id}`}
                  onClick={() => setIsSearchOpen(false)}
                  className="flex items-center gap-4 p-3 rounded-2xl bg-neutral-50 border border-black/5 hover:border-black/20 hover:bg-neutral-100 transition-all group"
                >
                  <div className="relative w-14 h-[70px] overflow-hidden bg-neutral-100 flex-shrink-0">
                    <Image src={p.images[0]} alt={p.name} fill className="object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] uppercase tracking-wider text-black/50">
                      {p.collection}
                    </span>
                    <h4 className="text-sm font-serif text-black group-hover:text-black/75 truncate">
                      {p.name}
                    </h4>
                    <p className="text-xs font-semibold text-black/90 mt-0.5">
                      {formatPKR(p.price)}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-black/40 group-hover:text-black group-hover:translate-x-1 transition-all" />
                </Link>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
