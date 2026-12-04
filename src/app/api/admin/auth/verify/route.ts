import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured, requireAdmin } from "@/lib/security/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: NextRequest) {
  try {
    const supabaseConfigured = isSupabaseConfigured();
    const admin = await requireAdmin(req);

    if (admin) {
      return NextResponse.json({
        authenticated: true,
        supabaseConfigured,
        needsInitialSetup: false,
        admin: {
          username: admin.username,
          email: admin.email,
        },
      });
    }

    let needsInitialSetup = false;
    if (supabaseConfigured) {
      const supabaseAdmin = createAdminClient();
      if (supabaseAdmin) {
        const { count } = await supabaseAdmin
          .from("profiles")
          .select("id", { count: "exact", head: true })
          .eq("role", "admin");
        needsInitialSetup = (count ?? 0) === 0;
      }
    }

    return NextResponse.json(
      {
        authenticated: false,
        supabaseConfigured,
        needsInitialSetup,
      },
      { status: 401 }
    );
  } catch {
    return NextResponse.json({ authenticated: false }, { status: 500 });
  }
}
