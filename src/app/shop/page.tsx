import React from "react";
import type { Metadata } from "next";
import { ShopClient } from "@/components/shop/ShopClient";
import { getCatalogProducts, getCategoriesFromDb } from "@/lib/db/supabase-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop Men's Clothing, Tracksuits & Tailoring in Karachi",
  description:
    "Browse SPOGMAI men's clothing in Karachi: tracksuits, formal shirts, trousers, prince coats and everyday menswear. Cash on Delivery nationwide.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage() {
  const [products, dbCategories] = await Promise.all([
    getCatalogProducts({ includeArchived: false }),
    getCategoriesFromDb(),
  ]);

  const catNames = new Set<string>(["All"]);
  for (const c of dbCategories) {
    if (c.isActive) catNames.add(c.name);
  }
  for (const p of products) {
    if (p.category) catNames.add(p.category);
  }

  return <ShopClient products={products} categories={Array.from(catNames)} />;
}
