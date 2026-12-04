import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/store";
import { getClientIp, logAdminAction, requireAdmin } from "@/lib/security/auth";

export async function GET(req: NextRequest) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const coupons = db.getCoupons();
    return NextResponse.json({ success: true, coupons });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();

    if (!body.code || !body.discountValue) {
      return NextResponse.json(
        { success: false, error: "Code and discountValue are required." },
        { status: 400 }
      );
    }

    const newCoupon = db.createCoupon({
      code: body.code.trim().toUpperCase(),
      discountType: body.discountType || "percentage",
      discountValue: Number(body.discountValue),
      minOrderAmount: body.minOrderAmount ? Number(body.minOrderAmount) : 0,
      expiryDate: body.expiryDate || "2027-12-31T23:59:59.000Z",
      usageLimit: body.usageLimit ? Number(body.usageLimit) : 100,
      isActive: true,
    });

    await logAdminAction({
      admin,
      action: "COUPON_CREATED",
      entityType: "coupon",
      entityId: newCoupon.id,
      details: { code: newCoupon.code },
      ipAddress: getClientIp(request),
    });

    return NextResponse.json({ success: true, coupon: newCoupon }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
