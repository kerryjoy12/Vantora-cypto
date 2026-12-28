import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/constants";
import { getAuthors, getCategories, listPublishedPosts } from "@/lib/data/public";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const now = new Date();

  const entries: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "hourly", priority: 1 },
    { url: `${base}/prices`, lastModified: now, changeFrequency: "hourly", priority: 0.8 },
    { url: `${base}/videos`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/disclaimer`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];

  try {
    const [posts, categories, authors] = await Promise.all([
      listPublishedPosts({ limit: 500 }),
      getCategories(),
      getAuthors(),
    ]);

    for (const category of categories) {
      entries.push({
        url: `${base}/${category.slug}`,
        lastModified: now,
        changeFrequency: "hourly",
        priority: 0.7,
      });
    }

    for (const author of authors) {
      entries.push({
        url: `${base}/author/${author.slug}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.5,
      });
    }

    for (const post of posts) {
      entries.push({
        url: `${base}/article/${post.slug}`,
        lastModified: new Date(post.updated_at || post.published_at || now),
        changeFrequency: "weekly",
        priority: 0.9,
      });
    }
  } catch (error) {
    console.error("[sitemap] Could not load posts:", error instanceof Error ? error.message : error);
  }

  return entries;
}
