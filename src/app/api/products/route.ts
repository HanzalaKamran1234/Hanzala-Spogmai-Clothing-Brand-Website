import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  createProductInDb,
  getCatalogProducts,
} from "@/lib/db/supabase-store";
import { getClientIp, logAdminAction, requireAdmin } from "@/lib/security/auth";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const collection = searchParams.get("collection");
    const featured = searchParams.get("featured");
    const includeArchived = searchParams.get("includeArchived") === "true";

    let allowArchived = false;
    if (includeArchived) {
      const admin = await requireAdmin(request);
      if (!admin) {
        return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
      }
      allowArchived = true;
    }

    let products = await getCatalogProducts({ includeArchived: allowArchived });

    if (category && category !== "All") {
      products = products.filter((p) => p.category === category);
    }
    if (collection && collection !== "All") {
      products = products.filter((p) => p.collection === collection);
    }
    if (featured === "true") {
      products = products.filter((p) => p.isFeatured);
    }

    return NextResponse.json({ success: true, count: products.length, products });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    if (!body.name || body.price === undefined || !body.category) {
      return NextResponse.json(
        { success: false, error: "Name, price, and category are required." },
        { status: 400 }
      );
    }

    const price = Number(body.price);
    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json(
        { success: false, error: "Price must be a valid non-negative number." },
        { status: 400 }
      );
    }

    const newProduct = await createProductInDb({
      sku: body.sku,
      slug: body.slug,
      name: String(body.name),
      subtitle: body.subtitle || "",
      price,
      originalPrice: body.originalPrice ? Number(body.originalPrice) : undefined,
      category: String(body.category),
      collection: body.collection || "New Arrivals",
      description: body.description || "",
      details: Array.isArray(body.details) ? body.details : undefined,
      fabric: body.fabric || "Casualwear Knit",
      careInstructions: Array.isArray(body.careInstructions) ? body.careInstructions : undefined,
      sizes: Array.isArray(body.sizes) && body.sizes.length ? body.sizes : ["S", "M", "L", "XL"],
      colors: Array.isArray(body.colors) ? body.colors : [],
      images: Array.isArray(body.images) ? body.images : [],
      isNewArrival: Boolean(body.isNewArrival),
      isBestSeller: Boolean(body.isBestSeller),
      isFeatured: Boolean(body.isFeatured),
      isPublished: body.isPublished !== false,
      isArchived: Boolean(body.isArchived),
      inStock: body.inStock !== false,
      stockQuantity: body.stockQuantity !== undefined ? Number(body.stockQuantity) : 0,
      seoTitle: body.seoTitle,
      seoDescription: body.seoDescription,
    });

    await logAdminAction({
      admin,
      action: "PRODUCT_CREATED",
      entityType: "product",
      entityId: newProduct.id,
      details: { name: newProduct.name, price: newProduct.price, category: newProduct.category },
      ipAddress: getClientIp(request),
    });

    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath("/collections");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ success: true, product: newProduct }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
