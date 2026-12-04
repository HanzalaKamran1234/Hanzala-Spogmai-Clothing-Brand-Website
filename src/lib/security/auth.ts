/**
 * Server-side Admin Authentication, Authorization & Rate Limiting for SPOGMAI
 * - Uses Supabase Auth + server-side profiles.role === 'admin' check
 * - Zero hardcoded passwords or credentials
 * - Sliding-window brute-force rate limiting
 */

import { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";

export const ADMIN_COOKIE_NAME = "spogmai_admin_session";

interface RateLimitRecord {
  failures: number;
  firstFailureAt: number;
  blockedUntil?: number;
}

const loginAttempts = new Map<string, RateLimitRecord>();
const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

export function checkLoginRateLimit(key: string): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const rec = loginAttempts.get(key);
  if (!rec) return { allowed: true, retryAfterSeconds: 0 };

  if (rec.blockedUntil && now < rec.blockedUntil) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((rec.blockedUntil - now) / 1000),
    };
  }

  if (now - rec.firstFailureAt > WINDOW_MS) {
    loginAttempts.delete(key);
    return { allowed: true, retryAfterSeconds: 0 };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordFailedLogin(key: string): void {
  const now = Date.now();
  const rec = loginAttempts.get(key);
  if (!rec || now - rec.firstFailureAt > WINDOW_MS) {
    loginAttempts.set(key, { failures: 1, firstFailureAt: now });
    return;
  }
  const failures = rec.failures + 1;
  loginAttempts.set(key, {
    failures,
    firstFailureAt: rec.firstFailureAt,
    blockedUntil: failures >= MAX_FAILURES ? now + WINDOW_MS : undefined,
  });
}

export function clearLoginAttempts(key: string): void {
  loginAttempts.delete(key);
}

export function validateStrongPassword(password: string): { valid: boolean; error?: string } {
  if (!password || password.length < 12) {
    return { valid: false, error: "Password must be at least 12 characters long." };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, error: "Password must include at least one uppercase letter." };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, error: "Password must include at least one lowercase letter." };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, error: "Password must include at least one number." };
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return { valid: false, error: "Password must include at least one special character." };
  }
  return { valid: true };
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export interface VerifiedAdmin {
  userId: string;
  profileId: string;
  username: string;
  email: string;
}

export async function authenticateAdminWithSupabase(
  usernameOrEmail: string,
  password: string
): Promise<{ ok: true; accessToken: string; admin: VerifiedAdmin } | { ok: false; error: string }> {
  const supabaseAdmin = createAdminClient();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

  if (!supabaseAdmin || !supabaseUrl || !supabaseAnonKey) {
    return {
      ok: false,
      error: "Supabase authentication is not configured yet. Please add Supabase environment variables.",
    };
  }

  const normalized = usernameOrEmail.trim().toLowerCase();
  if (!normalized || !password) {
    return { ok: false, error: "Username and password are required." };
  }

  // Server-side username -> email resolution (never exposed to browser)
  let resolvedEmail = normalized.includes("@") ? normalized : "";
  if (!resolvedEmail) {
    const { data: profileMatch } = await supabaseAdmin
      .from("profiles")
      .select("email, role")
      .eq("username", normalized)
      .eq("role", "admin")
      .maybeSingle();

    if (profileMatch?.email) {
      resolvedEmail = profileMatch.email;
    } else if (
      process.env.ADMIN_USERNAME &&
      process.env.ADMIN_EMAIL &&
      normalized === process.env.ADMIN_USERNAME.trim().toLowerCase()
    ) {
      resolvedEmail = process.env.ADMIN_EMAIL.trim().toLowerCase();
    }
  }

  if (!resolvedEmail) {
    return { ok: false, error: "Invalid administrator credentials." };
  }

  // Authenticate password using Supabase Auth
  const anonClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: authData, error: authError } = await anonClient.auth.signInWithPassword({
    email: resolvedEmail,
    password,
  });

  if (authError || !authData.session || !authData.user) {
    return { ok: false, error: "Invalid administrator credentials." };
  }

  // Strictly verify admin role server-side in profiles
  const { data: adminProfile, error: profileError } = await supabaseAdmin
    .from("profiles")
    .select("id, username, email, role")
    .eq("user_id", authData.user.id)
    .maybeSingle();

  if (profileError || !adminProfile || adminProfile.role !== "admin") {
    return { ok: false, error: "Access denied: administrator role required." };
  }

  return {
    ok: true,
    accessToken: authData.session.access_token,
    admin: {
      userId: authData.user.id,
      profileId: adminProfile.id,
      username: adminProfile.username || adminProfile.email,
      email: adminProfile.email,
    },
  };
}

export async function requireAdmin(req: NextRequest): Promise<VerifiedAdmin | null> {
  try {
    const authHeader = req.headers.get("Authorization");
    const cookieToken = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
    const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7).trim() : cookieToken;

    if (!token) return null;

    const supabaseAdmin = createAdminClient();
    if (!supabaseAdmin) return null;

    const { data: userData, error: userError } = await supabaseAdmin.auth.getUser(token);
    if (userError || !userData?.user) return null;

    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("id, username, email, role")
      .eq("user_id", userData.user.id)
      .maybeSingle();

    if (!profile || profile.role !== "admin") return null;

    return {
      userId: userData.user.id,
      profileId: profile.id,
      username: profile.username || profile.email,
      email: profile.email,
    };
  } catch {
    return null;
  }
}

export async function logAdminAction(params: {
  admin: VerifiedAdmin;
  action: string;
  entityType: string;
  entityId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
}) {
  try {
    const supabaseAdmin = createAdminClient();
    if (!supabaseAdmin) return;
    await supabaseAdmin.from("admin_audit_logs").insert({
      admin_profile_id: params.admin.profileId,
      admin_username: params.admin.username,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId || null,
      details: params.details || {},
      ip_address: params.ipAddress || null,
    });
  } catch {
    // Non-blocking audit log write
  }
}
