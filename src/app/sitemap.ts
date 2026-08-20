import type { MetadataRoute } from "next";
import { TRACKS, flatten } from "@/content";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/** Fixed once per build — not `new Date()` per request, which would tell
 *  crawlers every page changed on every deploy forever. */
const LAST_MODIFIED = new Date();

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, lastModified: LAST_MODIFIED, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/playground`, lastModified: LAST_MODIFIED, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/quiz`, lastModified: LAST_MODIFIED, changeFrequency: "monthly", priority: 0.7 },
  ];
  for (const t of TRACKS) {
    pages.push({ url: `${BASE}/learn/${t.id}`, lastModified: LAST_MODIFIED, changeFrequency: "weekly", priority: 0.9 });
    for (const l of flatten(t.id)) {
      pages.push({ url: `${BASE}/learn/${t.id}/${l.id}`, lastModified: LAST_MODIFIED, changeFrequency: "monthly", priority: 0.6 });
    }
  }
  return pages;
}
