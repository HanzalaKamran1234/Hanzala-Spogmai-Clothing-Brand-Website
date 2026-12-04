import { MetadataRoute } from "next";
import { getSiteSettingsFromDb } from "@/lib/db/supabase-store";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSiteSettingsFromDb();
  const allowAll = settings.allowIndexing !== false;

  return {
    rules: [
      {
        userAgent: "*",
        allow: allowAll ? "/" : undefined,
        disallow: allowAll ? ["/admin", "/api/", "/account", "/cart"] : ["/"],
      },
    ],
    sitemap: "https://spogmai.store/sitemap.xml",
  };
}
