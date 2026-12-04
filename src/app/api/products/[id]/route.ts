import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  deleteProductInDb,
  getProductByIdOrSlug,
  updateProductInDb,
} from "@/lib/db/supabase-store";
import { getClientIp, logAdminAction, requireAdmin } from "@/lib/security/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const admin = await requireAdmin(request);
    const product = await getProductByIdOrSlug(id, { includeArchived: Boolean(admin) });

    if (!product) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, product });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    if (body.price !== undefined && (!Number.isFinite(Number(body.price)) || Number(body.price) < 0)) {
      return NextResponse.json({ success: false, error: "Invalid price" }, { status: 400 });
    }

    const updated = await updateProductInDb(id, body);

    if (!updated) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }

    await logAdminAction({
      admin,
      action: body.isArchived !== undefined ? (body.isArchived ? "PRODUCT_ARCHIVED" : "PRODUCT_RESTORED") : "PRODUCT_UPDATED",
      entityType: "product",
      entityId: updated.id,
      details: { name: updated.name, price: updated.price, stockQuantity: updated.stockQuantity },
      ipAddress: getClientIp(request),
    });

    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath("/collections");
    revalidatePath(`/product/${updated.id}`);
    if (updated.slug) revalidatePath(`/product/${updated.slug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ success: true, product: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return PUT(request, context);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const deleted = await deleteProductInDb(id);

    if (!deleted) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }

    await logAdminAction({
      admin,
      action: "PRODUCT_DELETED",
      entityType: "product",
      entityId: id,
      ipAddress: getClientIp(request),
    });

    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath("/collections");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ success: true, message: "Product deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
