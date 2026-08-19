import type { MetadataRoute } from "next";
import { TRACKS, flatten } from "@/content";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/playground`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/quiz`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
  ];
  for (const t of TRACKS) {
    pages.push({ url: `${BASE}/learn/${t.id}`, lastModified: now, changeFrequency: "weekly", priority: 0.9 });
    for (const l of flatten(t.id)) {
      pages.push({ url: `${BASE}/learn/${t.id}/${l.id}`, lastModified: now, changeFrequency: "monthly", priority: 0.6 });
    }
  }
  return pages;
}
