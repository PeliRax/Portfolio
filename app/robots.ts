import type { MetadataRoute } from "next";
import { profile } from "@/components/desk/content";

export const dynamic = "force-static";
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: `${profile.website}/sitemap.xml` };
}
