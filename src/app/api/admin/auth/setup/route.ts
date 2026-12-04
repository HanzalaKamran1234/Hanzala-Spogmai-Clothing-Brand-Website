import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  isSupabaseConfigured,
  validateStrongPassword,
  getClientIp,
} from "@/lib/security/auth";

export async function POST(req: NextRequest) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Supabase environment variables are not configured on this server." },
        { status: 503 }
      );
    }

    const setupTokenEnv = process.env.ADMIN_SETUP_TOKEN || "";
    if (!setupTokenEnv) {
      return NextResponse.json(
        {
          error:
            "First-time setup is locked. Set ADMIN_SETUP_TOKEN in Vercel environment variables to enable initial admin creation.",
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const providedToken = String(body.setupToken || "");
    const username = String(body.username || "").trim().toLowerCase();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    const a = Buffer.from(providedToken);
    const b = Buffer.from(setupTokenEnv);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return NextResponse.json({ error: "Invalid setup token." }, { status: 403 });
    }

    if (!username || username.length < 4 || !/^[a-z0-9._-]+$/.test(username)) {
      return NextResponse.json(
        { error: "Username must be at least 4 characters (letters, numbers, ., _, -)." },
        { status: 400 }
      );
    }

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "A valid administrator email is required." }, { status: 400 });
    }

    const pwdCheck = validateStrongPassword(password);
    if (!pwdCheck.valid) {
      return NextResponse.json({ error: pwdCheck.error }, { status: 400 });
    }

    const supabaseAdmin = createAdminClient();
    if (!supabaseAdmin) {
      return NextResponse.json({ error: "Supabase admin client unavailable." }, { status: 503 });
    }

    // Only allow setup if 0 admin accounts exist
    const { count } = await supabaseAdmin
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin");

    if ((count ?? 0) > 0) {
      return NextResponse.json(
        { error: "An administrator account already exists. Setup is disabled." },
        { status: 403 }
      );
    }

    // Create Supabase Auth user
    const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { username, role: "admin" },
    });

    if (createError || !created.user) {
      return NextResponse.json(
        { error: createError?.message || "Failed to create administrator user." },
        { status: 400 }
      );
    }

    const { error: profileErr } = await supabaseAdmin.from("profiles").upsert(
      {
        user_id: created.user.id,
        email,
        username,
        full_name: "SPOGMAI Administrator",
        role: "admin",
      },
      { onConflict: "email" }
    );

    if (profileErr) {
      return NextResponse.json({ error: profileErr.message }, { status: 500 });
    }

    await supabaseAdmin.from("admin_audit_logs").insert({
      admin_username: username,
      action: "INITIAL_ADMIN_CREATED",
      entity_type: "auth",
      entity_id: created.user.id,
      ip_address: getClientIp(req),
    });

    return NextResponse.json({
      success: true,
      message: "Administrator account created securely. You may now sign in.",
    });
  } catch {
    return NextResponse.json({ error: "Initial setup failed." }, { status: 500 });
  }
}
