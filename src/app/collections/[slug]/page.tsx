import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { COLLECTIONS } from "@/data/products";
import { getCatalogProducts } from "@/lib/db/supabase-store";
import { ProductCard } from "@/components/product/ProductCard";
import { ChevronRight, ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const collection = COLLECTIONS.find((c) => c.slug === slug);

  if (!collection) {
    notFound();
  }

  const allProducts = await getCatalogProducts({ includeArchived: false });
  const collectionProducts = allProducts.filter(
    (p) => p.collection === collection.title || (collection.slug === "new-arrivals" && p.isNewArrival)
  );

  return (
    <div className="bg-white min-h-screen text-black pb-24">
      {/* Breadcrumb */}
      <div className="border-b border-black/10 bg-[#F5F5F5] py-3.5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center text-xs text-neutral-600 gap-2">
          <Link href="/" className="hover:text-black transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
          <Link href="/collections" className="hover:text-black transition-colors">
            Collections
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
          <span className="text-black">{collection.title}</span>
        </div>
      </div>

      {/* Hero Banner for Collection */}
      <div className="relative h-[420px] md:h-[480px] w-full overflow-hidden border-b border-black/10 flex items-center justify-center text-center">
        <Image
          src={collection.image}
          alt={collection.title}
          fill
          priority
          className="object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-white via-white/80 to-white/40" />

        <div className="relative z-10 max-w-3xl px-4 space-y-4">
          <span className="text-xs uppercase tracking-[0.3em] text-neutral-700">
            {collection.subtitle}
          </span>
          <h1 className="text-4xl sm:text-6xl font-serif font-bold uppercase tracking-tight text-black">
            {collection.title}
          </h1>
          <p className="text-xs sm:text-sm text-neutral-700 max-w-xl mx-auto leading-relaxed font-light">
            {collection.description}
          </p>
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-black/10 text-xs text-neutral-600">
          <span>{collectionProducts.length} pieces in this capsule</span>
          <Link href="/collections" className="flex items-center gap-1.5 hover:text-black transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Collections</span>
          </Link>
        </div>

        {collectionProducts.length === 0 ? (
          <div className="text-center py-20 text-neutral-500">
            New pieces are currently being finished in the atelier for this collection.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {collectionProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
