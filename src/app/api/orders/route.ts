import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/store";
import { getOrdersFromDb, getProductByIdOrSlug, updateProductInDb } from "@/lib/db/supabase-store";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/security/auth";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");
    const status = searchParams.get("status");

    const admin = await requireAdmin(request);
    if (!admin && !email) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    let orders = await getOrdersFromDb();

    if (email) {
      orders = orders.filter((o) => o.customerEmail.toLowerCase() === email.toLowerCase());
    }
    if (status && status !== "All") {
      orders = orders.filter((o) => o.status === status);
    }

    return NextResponse.json({ success: true, count: orders.length, orders });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.customerName || !body.customerPhone || !body.shippingAddress || !body.city) {
      return NextResponse.json(
        { success: false, error: "Name, phone, address, and city are strictly required." },
        { status: 400 }
      );
    }

    if (!body.items || !Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { success: false, error: "Order must contain at least one valid item." },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();
    if (supabase) {
      // Validate against live Supabase catalog
      let subtotal = 0;
      const validatedItems: {
        productId: string;
        productName: string;
        productImage: string;
        unitPrice: number;
        quantity: number;
        size: string;
        color?: string;
        lineTotal: number;
        remainingStock: number;
      }[] = [];

      for (const item of body.items) {
        const prod = await getProductByIdOrSlug(item.productId, { includeArchived: false });
        if (!prod) {
          return NextResponse.json(
            { success: false, error: "One or more selected products are no longer available." },
            { status: 400 }
          );
        }
        const qty = Math.max(1, Number(item.quantity || 1));
        if (!prod.inStock || prod.stockQuantity < qty) {
          return NextResponse.json(
            {
              success: false,
              error: `Insufficient stock for "${prod.name}". Available: ${prod.stockQuantity}.`,
            },
            { status: 400 }
          );
        }
        const lineTotal = prod.price * qty;
        subtotal += lineTotal;
        validatedItems.push({
          productId: prod.id,
          productName: prod.name,
          productImage: prod.images[0] || "",
          unitPrice: prod.price,
          quantity: qty,
          size: item.size || prod.sizes[0] || "M",
          color: item.color,
          lineTotal,
          remainingStock: prod.stockQuantity - qty,
        });
      }

      let discountAmount = 0;
      if (body.couponCode) {
        const coupon = db.validateCoupon(body.couponCode, subtotal);
        if (coupon.valid) discountAmount = coupon.discount;
      }

      const majorCities = [
        "karachi",
        "lahore",
        "islamabad",
        "rawalpindi",
        "faisalabad",
        "peshawar",
        "multan",
        "sialkot",
      ];
      const isMajor = majorCities.includes(String(body.city).trim().toLowerCase());
      const shippingFee = subtotal >= 10000 || subtotal === 0 ? 0 : isMajor ? 250 : 350;
      const total = Math.max(0, subtotal - discountAmount + shippingFee);
      const orderNumber = `SPOG-${Math.floor(100000 + Math.random() * 900000)}`;

      const { data: insertedOrder, error: orderErr } = await supabase
        .from("orders")
        .insert({
          order_number: orderNumber,
          customer_name: body.customerName.trim(),
          customer_email: body.customerEmail ? body.customerEmail.trim() : "contact@spogmai.store",
          customer_phone: body.customerPhone.trim(),
          shipping_address: body.shippingAddress.trim(),
          city: body.city,
          postal_code: body.postalCode || "",
          order_notes: body.orderNotes || "",
          payment_method: body.paymentMethod || "Cash on Delivery",
          payment_status: "Pending",
          status: "Pending",
          subtotal,
          shipping_fee: shippingFee,
          discount_amount: discountAmount,
          coupon_code: body.couponCode || null,
          total,
        })
        .select("*")
        .single();

      if (!orderErr && insertedOrder) {
        await supabase.from("order_items").insert(
          validatedItems.map((it) => ({
            order_id: insertedOrder.id,
            product_id: it.productId,
            product_name: it.productName,
            product_image: it.productImage,
            size: it.size,
            color: it.color || null,
            unit_price: it.unitPrice,
            quantity: it.quantity,
            line_total: it.lineTotal,
          }))
        );

        for (const it of validatedItems) {
          await updateProductInDb(it.productId, { stockQuantity: it.remainingStock });
        }

        return NextResponse.json(
          {
            success: true,
            order: {
              id: insertedOrder.id,
              orderNumber: insertedOrder.order_number,
              customerName: insertedOrder.customer_name,
              customerEmail: insertedOrder.customer_email,
              customerPhone: insertedOrder.customer_phone,
              shippingAddress: insertedOrder.shipping_address,
              city: insertedOrder.city,
              paymentMethod: insertedOrder.payment_method,
              status: insertedOrder.status,
              items: validatedItems.map((it) => ({
                productId: it.productId,
                productName: it.productName,
                productImage: it.productImage,
                price: it.unitPrice,
                quantity: it.quantity,
                size: it.size,
                color: it.color,
              })),
              subtotal,
              shippingFee,
              discountAmount,
              total,
              createdAt: insertedOrder.created_at,
            },
          },
          { status: 201 }
        );
      }
    }

    // Fallback local store
    const { order } = db.createOrder({
      customerName: body.customerName.trim(),
      customerEmail: body.customerEmail ? body.customerEmail.trim() : "contact@spogmai.store",
      customerPhone: body.customerPhone.trim(),
      shippingAddress: body.shippingAddress.trim(),
      city: body.city,
      postalCode: body.postalCode,
      orderNotes: body.orderNotes,
      items: body.items,
      couponCode: body.couponCode,
    });

    return NextResponse.json({ success: true, order }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
