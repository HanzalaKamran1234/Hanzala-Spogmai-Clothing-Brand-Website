import React from "react";
import { HomeClient } from "@/components/home/HomeClient";
import { getCatalogProducts } from "@/lib/db/supabase-store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await getCatalogProducts({ includeArchived: false });
  return <HomeClient products={products} />;
}
