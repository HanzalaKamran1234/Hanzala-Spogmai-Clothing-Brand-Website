import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  authenticateAdminWithSupabase,
  checkLoginRateLimit,
  clearLoginAttempts,
  getClientIp,
  logAdminAction,
  recordFailedLogin,
} from "@/lib/security/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const username = String(body.username || body.email || "").trim();
    const password = String(body.password || "");

    const ip = getClientIp(req);
    const rateKey = `${ip}:${username.toLowerCase()}`;
    const limit = checkLoginRateLimit(rateKey);

    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `Too many failed login attempts. Please try again in ${Math.ceil(
            limit.retryAfterSeconds / 60
          )} minute(s).`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSeconds) },
        }
      );
    }

    const result = await authenticateAdminWithSupabase(username, password);
    if (!result.ok) {
      recordFailedLogin(rateKey);
      return NextResponse.json({ error: result.error }, { status: 401 });
    }

    clearLoginAttempts(rateKey);

    await logAdminAction({
      admin: result.admin,
      action: "ADMIN_LOGIN",
      entityType: "auth",
      entityId: result.admin.profileId,
      ipAddress: ip,
    });

    const response = NextResponse.json({
      success: true,
      message: "Administrator session established",
      admin: {
        username: result.admin.username,
        email: result.admin.email,
      },
    });

    response.cookies.set(ADMIN_COOKIE_NAME, result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 8, // 8 hours
      path: "/",
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Authentication processing failed" },
      { status: 500 }
    );
  }
}
