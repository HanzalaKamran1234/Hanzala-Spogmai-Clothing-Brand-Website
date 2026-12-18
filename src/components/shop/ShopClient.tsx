"use client";

import React, { useState, useMemo, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { COLLECTIONS } from "@/data/products";
import { Product } from "@/types";
import { ProductCard } from "@/components/product/ProductCard";
import { useCart } from "@/context/CartContext";
import {
  SlidersHorizontal,
  X,
  ChevronDown,
  LayoutGrid,
  Grid3X3,
  Search,
} from "lucide-react";

function ShopContent({ products, categories }: { products: Product[]; categories: string[] }) {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";
  const initialCollection = searchParams.get("collection") || "All";
  const initialFilter = searchParams.get("filter") || "";

  const { wishlist } = useCart();

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedCollection, setSelectedCollection] = useState(initialCollection);
  const [selectedSize, setSelectedSize] = useState("All");
  const [sortBy, setSortBy] = useState<"featured" | "newest" | "price-asc" | "price-desc" | "rating">("featured");
  const [searchQuery, setSearchQuery] = useState("");
  const [showOnlyWishlist, setShowOnlyWishlist] = useState(initialFilter === "wishlist");
  const [showOnlyNew, setShowOnlyNew] = useState(initialFilter === "new");
  const [showOnlyBestSellers, setShowOnlyBestSellers] = useState(initialFilter === "bestsellers");
  const [showOnlySale, setShowOnlySale] = useState(initialFilter === "sale");
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [gridCols, setGridCols] = useState<3 | 4>(4);

  // Sync state when URL query params change (e.g., clicking Navbar links while on /shop)
  useEffect(() => {
    const cat = searchParams.get("category") || "All";
    const col = searchParams.get("collection") || "All";
    const filt = searchParams.get("filter") || "";

    setSelectedCategory(cat);
    setSelectedCollection(col);
    setShowOnlyWishlist(filt === "wishlist");
    setShowOnlyNew(filt === "new");
    setShowOnlyBestSellers(filt === "bestsellers");
    setShowOnlySale(filt === "sale");
  }, [searchParams]);

  const sizes = ["All", "S", "M", "L", "XL", "XXL", "Custom"];

  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        if (selectedCategory !== "All" && product.category !== selectedCategory) {
          return false;
        }
        if (selectedCollection !== "All" && product.collection !== selectedCollection) {
          return false;
        }
        if (selectedSize !== "All" && !product.sizes.includes(selectedSize as any)) {
          return false;
        }
        if (showOnlyWishlist && !wishlist.includes(product.id)) {
          return false;
        }
        if (showOnlyNew && !product.isNewArrival) {
          return false;
        }
        if (showOnlyBestSellers && !product.isBestSeller) {
          return false;
        }
        if (showOnlySale && !(product.originalPrice && product.originalPrice > product.price)) {
          return false;
        }
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesName = product.name.toLowerCase().includes(q);
          const matchesCat = product.category.toLowerCase().includes(q);
          const matchesFabric = product.fabric.toLowerCase().includes(q);
          const matchesSub = product.subtitle.toLowerCase().includes(q);
          if (!matchesName && !matchesCat && !matchesFabric && !matchesSub) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "price-asc") return a.price - b.price;
        if (sortBy === "price-desc") return b.price - a.price;
        if (sortBy === "rating") return b.rating - a.rating;
        if (sortBy === "newest") return (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0);
        return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
      });
  }, [
    products,
    selectedCategory,
    selectedCollection,
    selectedSize,
    showOnlyWishlist,
    showOnlyNew,
    showOnlyBestSellers,
    showOnlySale,
    searchQuery,
    sortBy,
    wishlist,
  ]);

  const resetFilters = () => {
    setSelectedCategory("All");
    setSelectedCollection("All");
    setSelectedSize("All");
    setSearchQuery("");
    setShowOnlyWishlist(false);
    setShowOnlyNew(false);
    setShowOnlyBestSellers(false);
    setShowOnlySale(false);
    setSortBy("featured");
  };

  const activeFiltersCount =
    (selectedCategory !== "All" ? 1 : 0) +
    (selectedCollection !== "All" ? 1 : 0) +
    (selectedSize !== "All" ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0) +
    (showOnlyWishlist ? 1 : 0) +
    (showOnlyNew ? 1 : 0) +
    (showOnlyBestSellers ? 1 : 0) +
    (showOnlySale ? 1 : 0);

  const pageTitle = showOnlyWishlist
    ? "Saved Wishlist"
    : showOnlySale
    ? "Seasonal Sale"
    : showOnlyNew
    ? "New Arrivals"
    : showOnlyBestSellers
    ? "Best Sellers"
    : selectedCategory !== "All"
    ? selectedCategory
    : "Shop All Menswear";

  return (
    <div className="bg-white min-h-screen pb-20 text-black">
      {/* Shop Header */}
      <div className="border-b border-neutral-200 bg-neutral-50 py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-2">
          <p className="text-[11px] uppercase tracking-[0.25em] text-neutral-500 font-semibold">
            SPOGMAI Storefront
          </p>
          <h1 className="text-3xl sm:text-5xl font-serif font-normal uppercase tracking-tight text-black">
            {pageTitle}
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 max-w-xl mx-auto">
            Browse men&apos;s tracksuits, traditional kurtas, formal wear, and everyday essentials. Prices in PKR with Cash on Delivery nationwide.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {/* Controls Bar */}
        <div className="flex flex-col gap-4 pb-6 border-b border-neutral-200">
          {/* Quick Merchandising Tabs + All Existing Categories */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={resetFilters}
              className={`px-4 py-2 text-xs uppercase tracking-wider font-medium whitespace-nowrap border transition-colors ${
                activeFiltersCount === 0
                  ? "bg-black text-white border-black"
                  : "bg-white text-neutral-700 border-neutral-300 hover:border-black hover:text-black"
              }`}
            >
              All Products
            </button>

            <button
              type="button"
              onClick={() => {
                setShowOnlyNew(!showOnlyNew);
                setShowOnlyBestSellers(false);
                setShowOnlySale(false);
                setShowOnlyWishlist(false);
              }}
              className={`px-4 py-2 text-xs uppercase tracking-wider font-medium whitespace-nowrap border transition-colors ${
                showOnlyNew
                  ? "bg-black text-white border-black"
                  : "bg-white text-neutral-700 border-neutral-300 hover:border-black hover:text-black"
              }`}
            >
              New Arrivals
            </button>

            <button
              type="button"
              onClick={() => {
                setShowOnlyBestSellers(!showOnlyBestSellers);
                setShowOnlyNew(false);
                setShowOnlySale(false);
                setShowOnlyWishlist(false);
              }}
              className={`px-4 py-2 text-xs uppercase tracking-wider font-medium whitespace-nowrap border transition-colors ${
                showOnlyBestSellers
                  ? "bg-black text-white border-black"
                  : "bg-white text-neutral-700 border-neutral-300 hover:border-black hover:text-black"
              }`}
            >
              Best Sellers
            </button>

            <button
              type="button"
              onClick={() => {
                setShowOnlySale(!showOnlySale);
                setShowOnlyNew(false);
                setShowOnlyBestSellers(false);
                setShowOnlyWishlist(false);
              }}
              className={`px-4 py-2 text-xs uppercase tracking-wider font-semibold whitespace-nowrap border transition-colors ${
                showOnlySale
                  ? "bg-[#D71920] text-white border-[#D71920]"
                  : "bg-white text-[#D71920] border-[#D71920]/40 hover:border-[#D71920]"
              }`}
            >
              Sale
            </button>

            {categories
              .filter((c) => c !== "All")
              .map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(selectedCategory === cat ? "All" : cat);
                    setShowOnlyWishlist(false);
                  }}
                  className={`px-4 py-2 text-xs uppercase tracking-wider font-medium whitespace-nowrap border transition-colors ${
                    selectedCategory === cat && !showOnlyWishlist
                      ? "bg-black text-white border-black"
                      : "bg-neutral-50 border-neutral-300 text-neutral-700 hover:border-black hover:text-black"
                  }`}
                >
                  {cat}
                </button>
              ))}
          </div>

          {/* Search, Filter Drawer, Sort, Grid Toggle */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search menswear..."
                className="w-full bg-neutral-50 border border-neutral-300 pl-9 pr-4 py-2 text-xs text-black placeholder-neutral-500 focus:outline-none focus:border-black transition-colors"
              />
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2.5 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setIsFilterDrawerOpen(!isFilterDrawerOpen)}
                className={`px-4 py-2 text-xs font-medium flex items-center gap-2 border transition-colors ${
                  activeFiltersCount > 0
                    ? "bg-neutral-100 border-black text-black"
                    : "bg-white border-neutral-300 text-neutral-700 hover:border-black hover:text-black"
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}</span>
              </button>

              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  aria-label="Sort products by"
                  className="appearance-none bg-white border border-neutral-300 px-4 py-2 pr-8 text-xs text-neutral-800 hover:border-black focus:outline-none focus:border-black cursor-pointer"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="newest">Sort: Newest</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-neutral-600 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              <div className="hidden lg:flex items-center border border-neutral-300 bg-white">
                <button
                  type="button"
                  onClick={() => setGridCols(3)}
                  className={`p-2 transition-colors ${
                    gridCols === 3 ? "bg-black text-white" : "text-neutral-600 hover:text-black"
                  }`}
                  title="3 Columns"
                  aria-label="3 Columns Grid"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setGridCols(4)}
                  className={`p-2 transition-colors ${
                    gridCols === 4 ? "bg-black text-white" : "text-neutral-600 hover:text-black"
                  }`}
                  title="4 Columns"
                  aria-label="4 Columns Grid"
                >
                  <Grid3X3 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Active Filter Tags */}
          {activeFiltersCount > 0 && (
            <div className="flex items-center gap-2 flex-wrap text-xs">
              <span className="text-neutral-500">Active:</span>

              {selectedCategory !== "All" && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-neutral-100 border border-neutral-300 text-black text-[11px]">
                  {selectedCategory}
                  <button type="button" onClick={() => setSelectedCategory("All")} aria-label="Remove category filter">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {selectedCollection !== "All" && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-neutral-100 border border-neutral-300 text-black text-[11px]">
                  {selectedCollection}
                  <button type="button" onClick={() => setSelectedCollection("All")} aria-label="Remove collection filter">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {selectedSize !== "All" && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-neutral-100 border border-neutral-300 text-black text-[11px]">
                  Size: {selectedSize}
                  <button type="button" onClick={() => setSelectedSize("All")} aria-label="Remove size filter">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {showOnlyNew && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-neutral-100 border border-neutral-300 text-black text-[11px]">
                  New Arrivals
                  <button type="button" onClick={() => setShowOnlyNew(false)} aria-label="Remove new arrivals filter">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {showOnlyBestSellers && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-neutral-100 border border-neutral-300 text-black text-[11px]">
                  Best Sellers
                  <button type="button" onClick={() => setShowOnlyBestSellers(false)} aria-label="Remove best sellers filter">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {showOnlySale && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#D71920]/10 border border-[#D71920]/30 text-[#D71920] text-[11px] font-medium">
                  Sale
                  <button type="button" onClick={() => setShowOnlySale(false)} aria-label="Remove sale filter">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {searchQuery && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-neutral-100 border border-neutral-300 text-black text-[11px]">
                  &ldquo;{searchQuery}&rdquo;
                  <button type="button" onClick={() => setSearchQuery("")} aria-label="Clear search query">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              <button
                type="button"
                onClick={resetFilters}
                className="text-neutral-600 hover:text-black underline text-[11px] ml-1"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Expandable Filter Drawer */}
        {isFilterDrawerOpen && (
          <div className="my-5 p-5 bg-neutral-50 border border-neutral-200 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-[11px] uppercase tracking-wider text-neutral-600 font-semibold block">
                Collection
              </label>
              <select
                value={selectedCollection}
                onChange={(e) => setSelectedCollection(e.target.value)}
                className="w-full bg-white border border-neutral-300 px-3 py-2 text-xs text-black focus:outline-none focus:border-black"
              >
                <option value="All">All Collections</option>
                {COLLECTIONS.map((c) => (
                  <option key={c.id} value={c.title}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] uppercase tracking-wider text-neutral-600 font-semibold block">
                Size
              </label>
              <div className="flex gap-1.5 flex-wrap">
                {sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`px-3 py-1.5 text-xs font-medium border ${
                      selectedSize === sz
                        ? "bg-black text-white border-black"
                        : "bg-white border-neutral-300 text-neutral-700 hover:border-black"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] uppercase tracking-wider text-neutral-600 font-semibold block">
                Quick Filters
              </label>
              <div className="flex flex-col gap-2 text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showOnlySale}
                    onChange={(e) => setShowOnlySale(e.target.checked)}
                    className="border-neutral-300 text-black focus:ring-0"
                  />
                  <span>On Sale Only</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showOnlyWishlist}
                    onChange={(e) => setShowOnlyWishlist(e.target.checked)}
                    className="border-neutral-300 text-black focus:ring-0"
                  />
                  <span>Saved Wishlist ({wishlist.length})</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Product Grid */}
        <div className="pt-6">
          <div className="flex items-center justify-between text-xs text-neutral-500 mb-5">
            <span>
              Showing <strong className="text-black">{filteredProducts.length}</strong>{" "}
              {filteredProducts.length === 1 ? "product" : "products"}
            </span>
            <span>All prices in PKR</span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="py-16 text-center space-y-4 bg-neutral-50 border border-neutral-200 px-4">
              <p className="text-xl font-serif text-black">No products match your filters</p>
              <p className="text-xs text-neutral-600 max-w-sm mx-auto">
                Try clearing or changing your category, size, or search query.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-6 py-2.5 bg-black text-white text-xs uppercase tracking-widest font-semibold hover:bg-neutral-800 transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div
              className={`grid grid-cols-2 ${
                gridCols === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"
              } gap-3 sm:gap-6`}
            >
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ShopClient({ products, categories }: { products: Product[]; categories: string[] }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center text-black text-sm">
          Loading Products...
        </div>
      }
    >
      <ShopContent products={products} categories={categories} />
    </Suspense>
  );
}
