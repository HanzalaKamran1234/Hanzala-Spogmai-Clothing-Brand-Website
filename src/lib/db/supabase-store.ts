import { createAdminClient } from "@/lib/supabase/admin";
import { db as fallbackStore } from "@/lib/db/store";
import { PRODUCTS as SEED_PRODUCTS, COLLECTIONS as SEED_COLLECTIONS } from "@/data/products";
import {
  Product,
  CategoryItem,
  Order,
  SiteSettings,
  AuditLogEntry,
  CollectionItem,
} from "@/types";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function mapRowToProduct(row: any): Product {
  const images = Array.isArray(row.images) ? row.images : [];
  const sizes = Array.isArray(row.sizes) ? row.sizes : ["S", "M", "L", "XL"];
  const colors = Array.isArray(row.colors) ? row.colors : [];
  const details = Array.isArray(row.details) ? row.details : [];
  const careInstructions = Array.isArray(row.care_instructions) ? row.care_instructions : [];
  const stockQuantity = Number(row.stock_quantity ?? 0);

  return {
    id: row.id,
    slug: row.slug || row.id,
    sku: row.sku,
    name: row.name,
    subtitle: row.subtitle || "",
    price: Number(row.price),
    originalPrice: row.original_price != null ? Number(row.original_price) : undefined,
    category: row.category_name || "Premium Casualwear",
    collection: row.collection_name || "New Arrivals",
    description: row.description || "",
    details,
    fabric: row.fabric || "Casualwear Knit",
    careInstructions,
    sizes,
    colors,
    images,
    isNewArrival: Boolean(row.is_new_arrival),
    isBestSeller: Boolean(row.is_bestseller),
    isFeatured: Boolean(row.is_featured),
    isArchived: Boolean(row.is_archived),
    isPublished: row.is_published !== false,
    inStock: Boolean(row.in_stock ?? stockQuantity > 0) && stockQuantity > 0,
    stockQuantity,
    rating: Number(row.rating ?? 5.0),
    reviewsCount: Number(row.reviews_count ?? 0),
    seoTitle: row.seo_title || undefined,
    seoDescription: row.seo_description || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function ensureInitialCatalogSeeded() {
  const supabase = createAdminClient();
  if (!supabase) return;

  const { count } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true });

  if ((count ?? 0) > 0) return;

  const rows = SEED_PRODUCTS.map((p) => ({
    sku: p.sku,
    slug: p.slug || p.id,
    name: p.name,
    subtitle: p.subtitle,
    price: p.price,
    original_price: p.originalPrice ?? null,
    category_name: p.category,
    collection_name: p.collection,
    description: p.description,
    details: p.details,
    fabric: p.fabric,
    care_instructions: p.careInstructions,
    sizes: p.sizes,
    colors: p.colors,
    images: p.images,
    is_new_arrival: Boolean(p.isNewArrival),
    is_bestseller: Boolean(p.isBestSeller),
    is_featured: Boolean(p.isFeatured),
    is_published: true,
    is_archived: false,
    in_stock: p.inStock,
    stock_quantity: p.stockQuantity,
    rating: p.rating,
    reviews_count: p.reviewsCount,
  }));

  await supabase.from("products").upsert(rows, { onConflict: "sku" });
}

export async function getCatalogProducts(options?: { includeArchived?: boolean }): Promise<Product[]> {
  const supabase = createAdminClient();
  if (!supabase) {
    const all = fallbackStore.getProducts();
    return options?.includeArchived
      ? all
      : all.filter((p) => !p.isArchived && p.isPublished !== false);
  }

  try {
    await ensureInitialCatalogSeeded();
    let query = supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (!options?.includeArchived) {
      query = query.eq("is_published", true).eq("is_archived", false);
    }

    const { data, error } = await query;
    if (error || !data) {
      return fallbackStore.getProducts();
    }
    return data.map(mapRowToProduct);
  } catch {
    return fallbackStore.getProducts();
  }
}

export async function getProductByIdOrSlug(
  idOrSlug: string,
  options?: { includeArchived?: boolean }
): Promise<Product | null> {
  const supabase = createAdminClient();
  if (!supabase) {
    const found =
      fallbackStore.getProducts().find((p) => p.id === idOrSlug || p.slug === idOrSlug) || null;
    if (!found) return null;
    if (!options?.includeArchived && (found.isArchived || found.isPublished === false)) return null;
    return found;
  }

  try {
    await ensureInitialCatalogSeeded();
    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);

    let query = supabase.from("products").select("*");
    query = isUuid
      ? query.or(`id.eq.${idOrSlug},slug.eq.${idOrSlug}`)
      : query.eq("slug", idOrSlug);

    const { data, error } = await query.maybeSingle();
    if (error || !data) {
      const localFound = fallbackStore
        .getProducts()
        .find((p) => p.id === idOrSlug || p.slug === idOrSlug);
      return localFound || null;
    }

    const mapped = mapRowToProduct(data);
    if (!options?.includeArchived && (mapped.isArchived || mapped.isPublished === false)) {
      return null;
    }
    return mapped;
  } catch {
    return (
      fallbackStore.getProducts().find((p) => p.id === idOrSlug || p.slug === idOrSlug) || null
    );
  }
}

export async function createProductInDb(input: Partial<Product>): Promise<Product> {
  const supabase = createAdminClient();
  const baseSlug = slugify(input.slug || input.name || `spogmai-item-${Date.now()}`);
  const uniqueSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
  const sku = input.sku?.trim() || `SPOG-${Date.now().toString().slice(-5)}`;
  const stockQty = Math.max(0, Number(input.stockQuantity ?? 0));

  if (!supabase) {
    return fallbackStore.createProduct({
      sku,
      slug: uniqueSlug,
      name: input.name || "Untitled Product",
      subtitle: input.subtitle || "",
      price: Number(input.price || 0),
      originalPrice: input.originalPrice ? Number(input.originalPrice) : undefined,
      category: input.category || "Premium Casualwear",
      collection: input.collection || "New Arrivals",
      description: input.description || "",
      details: input.details?.length ? input.details : ["Crafted by SPOGMAI"],
      fabric: input.fabric || "Casualwear Knit",
      careInstructions: input.careInstructions?.length ? input.careInstructions : ["Gentle wash"],
      sizes: input.sizes?.length ? input.sizes : ["S", "M", "L", "XL"],
      colors: input.colors?.length ? input.colors : [],
      images: input.images?.length ? input.images : [],
      isNewArrival: Boolean(input.isNewArrival),
      isBestSeller: Boolean(input.isBestSeller),
      isFeatured: Boolean(input.isFeatured),
      isArchived: false,
      isPublished: input.isPublished !== false,
      inStock: (input.inStock ?? true) && stockQty > 0,
      stockQuantity: stockQty,
      rating: 5.0,
      reviewsCount: 0,
      seoTitle: input.seoTitle,
      seoDescription: input.seoDescription,
    });
  }

  const { data, error } = await supabase
    .from("products")
    .insert({
      sku,
      slug: input.slug?.trim() ? slugify(input.slug) : uniqueSlug,
      name: input.name?.trim() || "Untitled Product",
      subtitle: input.subtitle?.trim() || "",
      price: Number(input.price || 0),
      original_price: input.originalPrice ? Number(input.originalPrice) : null,
      category_name: input.category || "Premium Casualwear",
      collection_name: input.collection || "New Arrivals",
      description: input.description?.trim() || "",
      details: input.details?.length ? input.details : ["Crafted by SPOGMAI"],
      fabric: input.fabric?.trim() || "Casualwear Knit",
      care_instructions: input.careInstructions?.length ? input.careInstructions : ["Gentle wash"],
      sizes: input.sizes?.length ? input.sizes : ["S", "M", "L", "XL"],
      colors: input.colors?.length ? input.colors : [],
      images: input.images?.length ? input.images : [],
      is_new_arrival: Boolean(input.isNewArrival),
      is_bestseller: Boolean(input.isBestSeller),
      is_featured: Boolean(input.isFeatured),
      is_published: input.isPublished !== false,
      is_archived: Boolean(input.isArchived),
      in_stock: (input.inStock ?? true) && stockQty > 0,
      stock_quantity: stockQty,
      seo_title: input.seoTitle?.trim() || null,
      seo_description: input.seoDescription?.trim() || null,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to create product in Supabase.");
  }

  return mapRowToProduct(data);
}

export async function updateProductInDb(
  idOrSlug: string,
  updates: Partial<Product>
): Promise<Product | null> {
  const supabase = createAdminClient();
  if (!supabase) {
    return fallbackStore.updateProduct(idOrSlug, updates);
  }

  const existing = await getProductByIdOrSlug(idOrSlug, { includeArchived: true });
  if (!existing) return null;

  const patch: Record<string, any> = { updated_at: new Date().toISOString() };
  if (updates.name !== undefined) patch.name = updates.name.trim();
  if (updates.subtitle !== undefined) patch.subtitle = updates.subtitle.trim();
  if (updates.slug !== undefined) patch.slug = slugify(updates.slug);
  if (updates.sku !== undefined) patch.sku = updates.sku.trim();
  if (updates.price !== undefined) patch.price = Number(updates.price);
  if (updates.originalPrice !== undefined) {
    patch.original_price = updates.originalPrice ? Number(updates.originalPrice) : null;
  }
  if (updates.category !== undefined) patch.category_name = updates.category;
  if (updates.collection !== undefined) patch.collection_name = updates.collection;
  if (updates.description !== undefined) patch.description = updates.description.trim();
  if (updates.details !== undefined) patch.details = updates.details;
  if (updates.fabric !== undefined) patch.fabric = updates.fabric;
  if (updates.careInstructions !== undefined) patch.care_instructions = updates.careInstructions;
  if (updates.sizes !== undefined) patch.sizes = updates.sizes;
  if (updates.colors !== undefined) patch.colors = updates.colors;
  if (updates.images !== undefined) patch.images = updates.images;
  if (updates.isNewArrival !== undefined) patch.is_new_arrival = Boolean(updates.isNewArrival);
  if (updates.isBestSeller !== undefined) patch.is_bestseller = Boolean(updates.isBestSeller);
  if (updates.isFeatured !== undefined) patch.is_featured = Boolean(updates.isFeatured);
  if (updates.isArchived !== undefined) patch.is_archived = Boolean(updates.isArchived);
  if (updates.isPublished !== undefined) patch.is_published = Boolean(updates.isPublished);
  if (updates.stockQuantity !== undefined) {
    const qty = Math.max(0, Number(updates.stockQuantity));
    patch.stock_quantity = qty;
    patch.in_stock = updates.inStock !== undefined ? Boolean(updates.inStock) && qty > 0 : qty > 0;
  } else if (updates.inStock !== undefined) {
    patch.in_stock = Boolean(updates.inStock);
  }
  if (updates.seoTitle !== undefined) patch.seo_title = updates.seoTitle?.trim() || null;
  if (updates.seoDescription !== undefined) {
    patch.seo_description = updates.seoDescription?.trim() || null;
  }

  const { data, error } = await supabase
    .from("products")
    .update(patch)
    .eq("id", existing.id)
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to update product.");
  }

  return mapRowToProduct(data);
}

export async function deleteProductInDb(idOrSlug: string): Promise<boolean> {
  const supabase = createAdminClient();
  if (!supabase) {
    return fallbackStore.deleteProduct(idOrSlug);
  }

  const existing = await getProductByIdOrSlug(idOrSlug, { includeArchived: true });
  if (!existing) return false;

  const { error } = await supabase.from("products").delete().eq("id", existing.id);
  if (error) throw new Error(error.message);
  return true;
}

export async function getCategoriesFromDb(): Promise<CategoryItem[]> {
  const supabase = createAdminClient();
  if (!supabase) {
    return [
      { id: "cat-1", slug: "mens-tracksuit", name: "Men's Tracksuit", displayOrder: 1, isActive: true },
      { id: "cat-2", slug: "tracksuits", name: "Tracksuits", displayOrder: 2, isActive: true },
      { id: "cat-3", slug: "t-shirts", name: "T-Shirts", displayOrder: 3, isActive: true },
      { id: "cat-4", slug: "pants-trousers", name: "Pants & Trousers", displayOrder: 4, isActive: true },
      { id: "cat-5", slug: "formal-shirts", name: "Formal Shirts", displayOrder: 5, isActive: true },
      { id: "cat-6", slug: "traditional-menswear", name: "Traditional Menswear", displayOrder: 6, isActive: true },
      { id: "cat-7", slug: "formal-wear", name: "Formal Wear", displayOrder: 7, isActive: true },
      { id: "cat-8", slug: "modern-classics", name: "Modern Classics", displayOrder: 8, isActive: true },
      { id: "cat-9", slug: "everyday-essentials", name: "Everyday Essentials", displayOrder: 9, isActive: true },
      { id: "cat-10", slug: "premium-casualwear", name: "Premium Casualwear", displayOrder: 10, isActive: true },
      { id: "cat-11", slug: "accessories", name: "Accessories", displayOrder: 11, isActive: true },
    ];
  }

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("display_order", { ascending: true });

  if (error || !data) return [];
  return data.map((c: any) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    description: c.description || "",
    displayOrder: Number(c.display_order ?? 0),
    isActive: c.is_active !== false,
  }));
}

export async function getSiteSettingsFromDb(): Promise<SiteSettings> {
  const local = fallbackStore.getSettings();
  const supabase = createAdminClient();
  if (!supabase) return local;

  try {
    const { data } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", "default")
      .maybeSingle();

    if (!data) return local;

    return {
      ...local,
      announcementBarText: data.announcement_bar_text || local.announcementBarText,
      isAnnouncementActive: data.is_announcement_active ?? true,
      freeShippingThreshold: Number(data.free_shipping_threshold ?? local.freeShippingThreshold),
      shippingRates: {
        majorCities: Number(data.major_city_shipping ?? local.shippingRates.majorCities),
        restOfPakistan: Number(data.rest_shipping ?? local.shippingRates.restOfPakistan),
      },
      defaultMetaTitle: data.default_meta_title || undefined,
      defaultMetaDescription: data.default_meta_description || undefined,
      socialShareImage: data.social_share_image || undefined,
      googleVerificationCode: data.google_verification_code || undefined,
      ga4MeasurementId: data.ga4_measurement_id || undefined,
      allowIndexing: data.allow_indexing !== false,
    };
  } catch {
    return local;
  }
}

export async function updateSiteSettingsInDb(updates: Partial<SiteSettings>): Promise<SiteSettings> {
  const localUpdated = fallbackStore.updateSettings(updates);
  const supabase = createAdminClient();
  if (!supabase) return localUpdated;

  const patch: Record<string, any> = {
    id: "default",
    updated_at: new Date().toISOString(),
  };
  if (updates.announcementBarText !== undefined) patch.announcement_bar_text = updates.announcementBarText;
  if (updates.isAnnouncementActive !== undefined) patch.is_announcement_active = updates.isAnnouncementActive;
  if (updates.freeShippingThreshold !== undefined) patch.free_shipping_threshold = updates.freeShippingThreshold;
  if (updates.shippingRates?.majorCities !== undefined) patch.major_city_shipping = updates.shippingRates.majorCities;
  if (updates.shippingRates?.restOfPakistan !== undefined) patch.rest_shipping = updates.shippingRates.restOfPakistan;
  if (updates.defaultMetaTitle !== undefined) patch.default_meta_title = updates.defaultMetaTitle;
  if (updates.defaultMetaDescription !== undefined) patch.default_meta_description = updates.defaultMetaDescription;
  if (updates.socialShareImage !== undefined) patch.social_share_image = updates.socialShareImage;
  if (updates.googleVerificationCode !== undefined) patch.google_verification_code = updates.googleVerificationCode;
  if (updates.ga4MeasurementId !== undefined) patch.ga4_measurement_id = updates.ga4MeasurementId;
  if (updates.allowIndexing !== undefined) patch.allow_indexing = updates.allowIndexing;

  await supabase.from("site_settings").upsert(patch, { onConflict: "id" });
  return getSiteSettingsFromDb();
}

export async function getAuditLogsFromDb(limit = 50): Promise<AuditLogEntry[]> {
  const supabase = createAdminClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("admin_audit_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (!data) return [];
  return data.map((row: any) => ({
    id: row.id,
    adminUsername: row.admin_username,
    action: row.action,
    entityType: row.entity_type,
    entityId: row.entity_id || undefined,
    details: row.details || {},
    ipAddress: row.ip_address || undefined,
    createdAt: row.created_at,
  }));
}

export async function getOrdersFromDb(): Promise<Order[]> {
  const supabase = createAdminClient();
  if (!supabase) return fallbackStore.getOrders();

  try {
    const { data: ordersData, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false });

    if (error || !ordersData) return fallbackStore.getOrders();
    if (ordersData.length === 0) return fallbackStore.getOrders();

    return ordersData.map((o: any) => ({
      id: o.id,
      orderNumber: o.order_number,
      customerName: o.customer_name,
      customerEmail: o.customer_email,
      customerPhone: o.customer_phone,
      shippingAddress: o.shipping_address,
      city: o.city,
      postalCode: o.postal_code || "",
      orderNotes: o.order_notes || "",
      paymentMethod: o.payment_method,
      paymentStatus: o.payment_status,
      status: o.status,
      codVerificationStatus: o.cod_verification_status || "Unverified",
      courierInfo: o.courier_info || undefined,
      milestones: Array.isArray(o.milestones) ? o.milestones : [],
      items: Array.isArray(o.order_items)
        ? o.order_items.map((it: any) => ({
            productId: it.product_id || "",
            productName: it.product_name,
            productImage: it.product_image || "",
            price: Number(it.unit_price),
            quantity: Number(it.quantity),
            size: it.size,
            color: it.color || undefined,
          }))
        : [],
      subtotal: Number(o.subtotal),
      shippingFee: Number(o.shipping_fee),
      discountAmount: Number(o.discount_amount),
      couponCode: o.coupon_code || undefined,
      total: Number(o.total),
      createdAt: o.created_at,
      updatedAt: o.updated_at,
    }));
  } catch {
    return fallbackStore.getOrders();
  }
}

export async function getCollectionsFromDb(): Promise<CollectionItem[]> {
  return SEED_COLLECTIONS;
}
