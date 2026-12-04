import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  authenticateAdminWithSupabase,
  getClientIp,
  logAdminAction,
  requireAdmin,
  validateStrongPassword,
} from "@/lib/security/auth";

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { currentPassword, newPassword } = await req.json();
    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: "Current password and new password are required." },
        { status: 400 }
      );
    }

    const pwdCheck = validateStrongPassword(String(newPassword));
    if (!pwdCheck.valid) {
      return NextResponse.json({ error: pwdCheck.error }, { status: 400 });
    }

    const verifyCurrent = await authenticateAdminWithSupabase(admin.email, String(currentPassword));
    if (!verifyCurrent.ok) {
      return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
    }

    const supabaseAdmin = createAdminClient();
    if (!supabaseAdmin) {
      return NextResponse.json({ error: "Supabase unavailable" }, { status: 503 });
    }

    const { error } = await supabaseAdmin.auth.admin.updateUserById(admin.userId, {
      password: String(newPassword),
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    await logAdminAction({
      admin,
      action: "ADMIN_PASSWORD_CHANGED",
      entityType: "auth",
      entityId: admin.userId,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch {
    return NextResponse.json({ error: "Password update failed." }, { status: 500 });
  }
}
