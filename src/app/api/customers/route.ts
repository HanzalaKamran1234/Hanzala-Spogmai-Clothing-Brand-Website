import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/store";
import { requireAdmin } from "@/lib/security/auth";

export async function GET(req: NextRequest) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const customers = db.getCustomers();
    return NextResponse.json({ success: true, count: customers.length, customers });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
