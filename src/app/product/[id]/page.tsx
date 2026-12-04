import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";
import { getCatalogProducts, getProductByIdOrSlug } from "@/lib/db/supabase-store";
import { BRAND_INFO } from "@/lib/constants/store";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductByIdOrSlug(id, { includeArchived: false });

  if (!product) {
    return { title: "Product Not Found" };
  }

  const title = product.seoTitle || `${product.name} | PKR ${product.price.toLocaleString("en-PK")}`;
  const description =
    product.seoDescription ||
    `${product.name} — ${product.subtitle || product.description.slice(0, 140)} Available at SPOGMAI Karachi for PKR ${product.price.toLocaleString("en-PK")}.`;
  const canonicalPath = `/product/${product.slug || product.id}`;
  const primaryImage = product.images[0] || "/images/products/tracksuit-woodland-camo.jpg";

  return {
    title,
    description,
    alternates: { canonical: canonicalPath },
    openGraph: {
      title,
      description,
      url: `${BRAND_INFO.website}${canonicalPath}`,
      images: [{ url: primaryImage, alt: product.name }],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, allProducts] = await Promise.all([
    getProductByIdOrSlug(id, { includeArchived: false }),
    getCatalogProducts({ includeArchived: false }),
  ]);

  if (!product) {
    notFound();
  }

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.sku,
    image: product.images,
    brand: {
      "@type": "Brand",
      name: "SPOGMAI",
    },
    offers: {
      "@type": "Offer",
      url: `${BRAND_INFO.website}/product/${product.slug || product.id}`,
      priceCurrency: "PKR",
      price: product.price,
      availability: product.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <ProductDetailClient product={product} allProducts={allProducts} />
    </>
  );
}
