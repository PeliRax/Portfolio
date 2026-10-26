import type { MetadataRoute } from "next";
import { profile } from "@/components/desk/content";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: profile.website, changeFrequency: "monthly", priority: 1 }];
}
