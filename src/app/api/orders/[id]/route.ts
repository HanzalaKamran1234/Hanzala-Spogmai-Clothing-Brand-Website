import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/store";
import { CourierService } from "@/lib/couriers";
import { createAdminClient } from "@/lib/supabase/admin";
import { getClientIp, logAdminAction, requireAdmin } from "@/lib/security/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const order = db.getOrderById(id);

    if (!order) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, order });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Error fetching order";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function PATCH(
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

    const supabase = createAdminClient();
    if (supabase) {
      const isUuid =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
      if (isUuid) {
        const patch: Record<string, any> = { updated_at: new Date().toISOString() };
        if (body.status) patch.status = body.status;
        if (body.paymentStatus) patch.payment_status = body.paymentStatus;
        if (body.codVerificationStatus) patch.cod_verification_status = body.codVerificationStatus;
        if (body.internalNotes !== undefined) patch.internal_notes = body.internalNotes;

        const { data: updatedRow, error } = await supabase
          .from("orders")
          .update(patch)
          .eq("id", id)
          .select("*")
          .maybeSingle();

        if (!error && updatedRow) {
          await logAdminAction({
            admin,
            action: "ORDER_UPDATED",
            entityType: "order",
            entityId: id,
            details: patch,
            ipAddress: getClientIp(request),
          });
          return NextResponse.json({ success: true, order: updatedRow });
        }
      }
    }

    if (body.codVerificationStatus) {
      const updated = db.updateCodVerification(id, body.codVerificationStatus);
      if (!updated) {
        return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
      }
      return NextResponse.json({ success: true, order: updated });
    }

    let courierInfo = body.courierInfo;
    if (body.status === "Shipped" && body.autoBookCourier) {
      const order = db.getOrderById(id);
      if (order) {
        const courierChoice = body.courierChoice || "Trax";
        const booking = await CourierService.bookShipment(courierChoice, {
          orderNumber: order.orderNumber,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          customerAddress: order.shippingAddress,
          city: order.city,
          orderAmount: order.paymentStatus === "Paid" ? 0 : order.total,
          weightKg: 1.5,
          itemDescription: `SPOGMAI Menswear: ${order.items.map((i) => i.productName).join(", ")}`,
          pieces: order.items.length,
        });

        courierInfo = {
          courierName: booking.courierName,
          trackingNumber: booking.trackingNumber,
          trackingUrl: booking.trackingUrl,
          dispatchedAt: new Date().toISOString(),
        };
      }
    }

    if (body.status) {
      const updated = db.updateOrderStatus(id, body.status, body.paymentStatus, courierInfo);
      if (!updated) {
        return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
      }
      await logAdminAction({
        admin,
        action: "ORDER_STATUS_UPDATED",
        entityType: "order",
        entityId: id,
        details: { status: body.status },
        ipAddress: getClientIp(request),
      });
      return NextResponse.json({ success: true, order: updated });
    }

    return NextResponse.json({ success: false, error: "No valid action specified." }, { status: 400 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Error updating order";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
