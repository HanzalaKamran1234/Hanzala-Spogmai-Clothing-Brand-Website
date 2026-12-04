import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/store";
import { requireAdmin } from "@/lib/security/auth";

export async function GET(req: NextRequest) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const analytics = db.getAnalytics();
    return NextResponse.json(analytics);
  } catch {
    return NextResponse.json({ error: "Failed to generate analytics" }, { status: 500 });
  }
}
