import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSiteSettingsFromDb, updateSiteSettingsInDb } from "@/lib/db/supabase-store";
import { getClientIp, logAdminAction, requireAdmin } from "@/lib/security/auth";

export async function GET() {
  try {
    const settings = await getSiteSettingsFromDb();
    return NextResponse.json(settings);
  } catch {
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const updated = await updateSiteSettingsInDb(body);

    await logAdminAction({
      admin,
      action: "SITE_SETTINGS_UPDATED",
      entityType: "settings",
      entityId: "default",
      ipAddress: getClientIp(req),
    });

    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath("/robots.txt");

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
