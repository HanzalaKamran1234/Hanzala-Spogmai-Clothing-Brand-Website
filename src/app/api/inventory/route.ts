import { NextRequest, NextResponse } from "next/server";
import { getCatalogProducts, updateProductInDb } from "@/lib/db/supabase-store";
import { getClientIp, logAdminAction, requireAdmin } from "@/lib/security/auth";

export async function GET(req: NextRequest) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const products = (await getCatalogProducts({ includeArchived: true })).map((p) => ({
      id: p.id,
      sku: p.sku,
      name: p.name,
      category: p.category,
      price: p.price,
      stockQuantity: p.stockQuantity,
      inStock: p.inStock,
      isLowStock: p.stockQuantity < 15,
      sizes: p.sizes,
    }));
    return NextResponse.json({ success: true, inventory: products });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { productId, quantity } = body;

    if (!productId || quantity === undefined) {
      return NextResponse.json(
        { success: false, error: "productId and quantity are required." },
        { status: 400 }
      );
    }

    const updated = await updateProductInDb(productId, {
      stockQuantity: Math.max(0, Number(quantity)),
    });
    if (!updated) {
      return NextResponse.json({ success: false, error: "Product not found." }, { status: 404 });
    }

    await logAdminAction({
      admin,
      action: "INVENTORY_UPDATED",
      entityType: "product",
      entityId: updated.id,
      details: { stockQuantity: updated.stockQuantity },
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ success: true, message: "Inventory updated successfully." });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
