import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/security/auth";
import { getAuditLogsFromDb } from "@/lib/db/supabase-store";

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const logs = await getAuditLogsFromDb(60);
  return NextResponse.json({ success: true, logs });
}
