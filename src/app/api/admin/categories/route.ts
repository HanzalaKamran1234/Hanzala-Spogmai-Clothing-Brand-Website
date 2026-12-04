import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCategoriesFromDb } from "@/lib/db/supabase-store";
import { getClientIp, logAdminAction, requireAdmin } from "@/lib/security/auth";

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET() {
  try {
    const categories = await getCategoriesFromDb();
    return NextResponse.json({ success: true, categories });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const supabase = createAdminClient();
    if (!supabase) return NextResponse.json({ error: "Supabase unavailable" }, { status: 503 });

    const body = await req.json();
    const name = String(body.name || "").trim();
    if (!name) return NextResponse.json({ error: "Category name is required." }, { status: 400 });

    const slug = slugify(body.slug || name);
    const { data, error } = await supabase
      .from("categories")
      .insert({
        name,
        slug,
        description: String(body.description || "").trim(),
        display_order: Number(body.displayOrder ?? 99),
        is_active: body.isActive !== false,
      })
      .select("*")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await logAdminAction({
      admin,
      action: "CATEGORY_CREATED",
      entityType: "category",
      entityId: data.id,
      details: { name, slug },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ success: true, category: data }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const supabase = createAdminClient();
    if (!supabase) return NextResponse.json({ error: "Supabase unavailable" }, { status: 503 });

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Category id is required." }, { status: 400 });

    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await logAdminAction({
      admin,
      action: "CATEGORY_DELETED",
      entityType: "category",
      entityId: id,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
