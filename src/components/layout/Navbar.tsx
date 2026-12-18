"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { CATEGORIES } from "@/data/products";
import { ShoppingBag, Heart, Menu, X, User, Search, ChevronDown } from "lucide-react";

function NavbarContent() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const { cartCount, wishlist, setIsCartOpen, setIsSearchOpen } = useCart();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 16);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setCategoriesOpen(false);
  }, [pathname, searchParams]);

  const categoryList = CATEGORIES.filter((c) => c !== "All");

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/shop" },
    { name: "New Arrivals", href: "/shop?filter=new" },
    { name: "Best Sellers", href: "/shop?filter=bestsellers" },
  ];

  const isLinkActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/shop") {
      return (
        pathname === "/shop" &&
        !searchParams.get("filter") &&
        !searchParams.get("category")
      );
    }
    if (href.includes("?filter=")) {
      const expectedFilter = new URLSearchParams(href.split("?")[1]).get("filter");
      return pathname === "/shop" && searchParams.get("filter") === expectedFilter;
    }
    return pathname === href;
  };

  return (
    <nav
      className={`w-full bg-white border-b transition-shadow duration-200 ${
        isScrolled
          ? "border-neutral-200 py-3 shadow-sm"
          : "border-neutral-200 py-3.5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* LEFT: Existing SPOGMAI Logo */}
        <div className="flex-shrink-0">
          <Link
            href="/"
            className="block py-1 focus:outline-none"
            aria-label="SPOGMAI Homepage"
          >
            <span className="text-xl sm:text-2xl font-serif font-bold tracking-[0.26em] uppercase text-black hover:text-neutral-700 transition-colors">
              SPOGMAI
            </span>
          </Link>
        </div>

        {/* CENTER: Simple, Obvious Desktop Navigation */}
        <div className="hidden lg:flex items-center space-x-7 xl:space-x-9">
          {navLinks.map((item) => {
            const active = isLinkActive(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`relative py-1.5 text-xs uppercase tracking-[0.16em] whitespace-nowrap transition-colors ${
                  active
                    ? "text-black font-semibold"
                    : "text-neutral-600 hover:text-black font-medium"
                }`}
              >
                <span>{item.name}</span>
                {active && (
                  <span className="absolute bottom-0 left-0 w-full h-[2px] bg-black" />
                )}
              </Link>
            );
          })}

          {/* Categories Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setCategoriesOpen(true)}
            onMouseLeave={() => setCategoriesOpen(false)}
          >
            <Link
              href="/collections"
              className={`relative py-1.5 text-xs uppercase tracking-[0.16em] whitespace-nowrap transition-colors inline-flex items-center gap-1 ${
                pathname.startsWith("/collections") || Boolean(searchParams.get("category"))
                  ? "text-black font-semibold"
                  : "text-neutral-600 hover:text-black font-medium"
              }`}
            >
              <span>Categories</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </Link>

            {categoriesOpen && (
              <div className="absolute left-0 top-full pt-2 w-60 z-50">
                <div className="bg-white border border-neutral-200 shadow-lg py-2">
                  <Link
                    href="/shop"
                    className="block px-4 py-2 text-xs uppercase tracking-[0.12em] font-semibold text-black hover:bg-neutral-100"
                  >
                    All Products
                  </Link>
                  <Link
                    href="/shop?filter=sale"
                    className="block px-4 py-2 text-xs uppercase tracking-[0.12em] font-semibold text-[#D71920] hover:bg-neutral-100"
                  >
                    Sale Offers
                  </Link>
                  <div className="my-1 border-t border-neutral-100" />
                  {categoryList.map((cat) => (
                    <Link
                      key={cat}
                      href={`/shop?category=${encodeURIComponent(cat)}`}
                      className="block px-4 py-2 text-xs text-neutral-700 hover:text-black hover:bg-neutral-100 transition-colors"
                    >
                      {cat}
                    </Link>
                  ))}
                  <div className="my-1 border-t border-neutral-100" />
                  <Link
                    href="/collections"
                    className="block px-4 py-2 text-xs uppercase tracking-[0.12em] text-neutral-600 hover:text-black hover:bg-neutral-100"
                  >
                    View All Collections →
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Search, Account, Wishlist, Cart, Mobile Menu */}
        <div className="flex items-center space-x-2 sm:space-x-3.5">
          <button
            onClick={() => setIsSearchOpen(true)}
            className="text-neutral-700 hover:text-black p-2 transition-colors"
            aria-label="Search products"
            title="Search"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>

          <Link
            href="/account"
            className="text-neutral-700 hover:text-black p-2 transition-colors"
            aria-label="My Account"
            title="Account"
          >
            <User className="w-[18px] h-[18px]" />
          </Link>

          <Link
            href="/wishlist"
            className="relative text-neutral-700 hover:text-black p-2 transition-colors hidden sm:inline-flex"
            aria-label="Wishlist"
            title="Wishlist"
          >
            <Heart className="w-[18px] h-[18px]" />
            {wishlist.length > 0 && (
              <span className="absolute top-1 right-0.5 min-w-[15px] h-[15px] px-1 bg-black text-white text-[9px] font-bold flex items-center justify-center rounded-full">
                {wishlist.length}
              </span>
            )}
          </Link>

          <button
            onClick={() => setIsCartOpen(true)}
            className="relative text-neutral-700 hover:text-black p-2 transition-colors inline-flex items-center gap-1.5"
            aria-label="Shopping Cart"
            title="Cart"
          >
            <ShoppingBag className="w-[18px] h-[18px]" />
            {cartCount > 0 && (
              <span className="absolute top-1 right-0.5 min-w-[15px] h-[15px] px-1 bg-[#D71920] text-white text-[9px] font-bold flex items-center justify-center rounded-full">
                {cartCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden text-black p-2 hover:text-neutral-600 focus:outline-none"
            aria-label="Toggle Mobile Menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* MOBILE HEADER MENU */}
      {mobileMenuOpen && (
        <div className="lg:hidden w-full bg-white border-t border-neutral-200 px-5 py-5 max-h-[calc(100dvh-100px)] overflow-y-auto shadow-lg">
          <div className="flex flex-col space-y-1">
            {navLinks.map((link) => {
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-sm uppercase tracking-[0.16em] py-3 border-b border-neutral-100 flex items-center justify-between ${
                    active ? "text-black font-semibold" : "text-neutral-700"
                  }`}
                >
                  <span>{link.name}</span>
                  {active && <span className="w-1.5 h-1.5 bg-black rounded-full" />}
                </Link>
              );
            })}

            <Link
              href="/shop?filter=sale"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm uppercase tracking-[0.16em] py-3 border-b border-neutral-100 text-[#D71920] font-semibold"
            >
              Sale
            </Link>

            {/* Mobile Categories */}
            <div className="py-3 border-b border-neutral-100">
              <div className="text-[11px] uppercase tracking-[0.2em] text-neutral-500 font-semibold mb-2">
                Categories
              </div>
              <div className="grid grid-cols-2 gap-2">
                {categoryList.map((cat) => (
                  <Link
                    key={cat}
                    href={`/shop?category=${encodeURIComponent(cat)}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-xs text-neutral-700 hover:text-black bg-neutral-50 border border-neutral-200 px-3 py-2 truncate"
                  >
                    {cat}
                  </Link>
                ))}
              </div>
            </div>

            {/* Utility Links */}
            <div className="pt-3 grid grid-cols-2 gap-2 text-xs text-neutral-700">
              <Link
                href="/track"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 hover:text-black"
              >
                Track Order
              </Link>
              <Link
                href="/size-guide"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 hover:text-black"
              >
                Size Guide
              </Link>
              <Link
                href="/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 hover:text-black"
              >
                Wishlist ({wishlist.length})
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 hover:text-black"
              >
                Store & Contact
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

export function Navbar() {
  return (
    <Suspense
      fallback={
        <nav className="w-full bg-white py-3.5 border-b border-neutral-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
            <Link href="/" className="block py-1" aria-label="SPOGMAI Homepage">
              <span className="text-xl sm:text-2xl font-serif font-bold tracking-[0.26em] uppercase text-black">
                SPOGMAI
              </span>
            </Link>
            <div className="hidden lg:flex items-center space-x-8">
              <span className="text-xs uppercase tracking-[0.16em] text-neutral-600">Home</span>
              <span className="text-xs uppercase tracking-[0.16em] text-neutral-600">Shop</span>
              <span className="text-xs uppercase tracking-[0.16em] text-neutral-600">New Arrivals</span>
              <span className="text-xs uppercase tracking-[0.16em] text-neutral-600">Best Sellers</span>
              <span className="text-xs uppercase tracking-[0.16em] text-neutral-600">Categories</span>
            </div>
            <div className="w-24" />
          </div>
        </nav>
      }
    >
      <NavbarContent />
    </Suspense>
  );
}
