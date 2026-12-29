import "server-only";
import { isSupabaseConfigured } from "@/lib/backend";
import { newId, readLocalStore, writeLocalStore } from "@/lib/local/store";
import { db } from "@/lib/data/core";
import { getCategories } from "@/lib/data/public";
import { getAuthors } from "@/lib/data/public";
import type { Author, Category, PostRecord } from "@/lib/types";
import { slugify, sanitizePostHtml, plainText, calculateReadingMinutes } from "@/lib/content";
import { matchCategory, extractCoinTags } from "./match";
import { loadPreview, loadImported, saveImported } from "./storage";
import type { BloggerPost } from "./parse";
import fs from "node:fs/promises";
import path from "node:path";

export interface ImportResultItem {
  bloggerId: string;
  title: string;
  status: "imported" | "skipped" | "duplicate" | "failed";
  postId?: string;
  slug?: string;
  category?: string;
  publishedAt?: string | null;
  coverImage?: string;
  imageError?: string;
  error?: string;
  message?: string;
}

export interface ImportSummary {
  total: number;
  imported: number;
  skipped: number;
  duplicates: number;
  failed: number;
  missingImages: number;
  unmatchedCategories: number;
  items: ImportResultItem[];
  startedAt: string;
  finishedAt: string;
}

function safeFileName(name: string): string {
  return name.replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 120);
}

async function downloadCover(url: string, bloggerId: string): Promise<{ localPath: string | null; error?: string }> {
  try {
    if (!/^https?:\/\//i.test(url)) return { localPath: null, error: "Not a remote URL" };
    const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) return { localPath: null, error: `HTTP ${res.status}` };
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length === 0) return { localPath: null, error: "Empty image" };
    const extMatch = url.match(/\.(jpe?g|png|webp|avif|gif)(\?|$)/i);
    const ext = extMatch ? `.${extMatch[1].toLowerCase().replace("jpeg", "jpg")}` : ".jpg";
    const name = safeFileName(`blogger-${bloggerId.slice(-8)}-cover${ext}`);
    const dir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, name), buf);
    return { localPath: `/uploads/${name}` };
  } catch (e) {
    return { localPath: null, error: e instanceof Error ? e.message : String(e) };
  }
}

function firstParagraph(html: string): string {
  const m = html.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  return m ? plainText(m[1]) : plainText(html).slice(0, 280);
}

export async function importBloggerPosts(
  adminUserId: string,
  selectedIds: string[],
): Promise<ImportSummary> {
  const startedAt = new Date().toISOString();
  const preview = (await loadPreview()) as { rawPosts?: BloggerPost[]; posts?: BloggerPost[] } | null;
  const posts: BloggerPost[] = (preview && Array.isArray(preview.rawPosts)) ? preview.rawPosts : (preview && Array.isArray(preview.posts) ? preview.posts : []);
  const byId = new Map(posts.map((p) => [p.bloggerId, p]));

  const categories: Category[] = await getCategories();
  const authors: Author[] = await getAuthors();
  const defaultAuthor = authors[0];
  if (!defaultAuthor) throw new Error("No author exists. Create an author first.");

  const importedMap = await loadImported();

  // existing slugs
  const existingSlugs = new Set<string>();
  if (isSupabaseConfigured()) {
    const { data } = await db().from("posts").select("slug");
    for (const r of data ?? []) existingSlugs.add((r as { slug: string }).slug);
  } else {
    const store = await readLocalStore();
    for (const p of store.posts) existingSlugs.add(p.slug);
  }

  const items: ImportResultItem[] = [];
  let missingImages = 0;
  let unmatchedCategories = 0;

  for (const bid of selectedIds) {
    const post = byId.get(bid);
    if (!post) {
      items.push({ bloggerId: bid, title: "(unknown)", status: "failed", error: "Not found in preview" });
      continue;
    }
    // duplicate check
    if (importedMap[bid]) {
      items.push({ bloggerId: bid, title: post.title, status: "duplicate", postId: importedMap[bid], message: "Already imported" });
      continue;
    }

    try {
      // category match
      const { categoryId } = matchCategory(post.labels, categories);
      if (!categoryId) {
        unmatchedCategories++;
        items.push({ bloggerId: bid, title: post.title, status: "failed", error: "No category available" });
        continue;
      }
      const cat = categories.find((c) => c.id === categoryId);
      // Determine if matched loosely (no direct/keyword) -> track unmatched
      const directOrKeyword = post.labels.some((l) => l.toLowerCase() === cat?.slug || l.toLowerCase() === cat?.name.toLowerCase());
      // heuristic: if no label contains category keyword, count as unmatched-ish
      const matchedByKeyword = KEYWORD_HIT(post.labels, cat?.slug ?? "");
      if (!matchedByKeyword && !directOrKeyword) unmatchedCategories++;

      // slug
      let slug = post.filename ? post.filename.split("/").pop()?.replace(/\.html?$/i, "") || slugify(post.title) : slugify(post.title);
      slug = slugify(slug || post.title);
      let finalSlug = slug;
      let counter = 2;
      while (existingSlugs.has(finalSlug)) {
        finalSlug = `${slug}-${counter}`;
        counter++;
      }

      // cover image
      const firstImg = post.images[0]?.src ?? "";
      let coverUrl = firstImg;
      let imageError: string | undefined;
      if (firstImg) {
        const dl = await downloadCover(firstImg, post.bloggerId);
        if (dl.localPath) coverUrl = dl.localPath;
        else imageError = dl.error;
      } else {
        imageError = "No image in post";
      }
      if (imageError) missingImages++;

      // body
      const bodyHtml = sanitizePostHtml(post.content);
      const summary = (post.metaDescription || firstParagraph(bodyHtml)).slice(0, 500);
      const seoTitle = (post.title || "").slice(0, 70);
      const seoDesc = (post.metaDescription || summary).slice(0, 170);
      const coinTags = extractCoinTags(post.labels);
      const publishedAt = post.status === "published" ? (post.published || post.created || new Date().toISOString()) : null;
      const status = post.status === "draft" ? "draft" : "published";

      // append source link
      const sourceLink = post.bloggerUrl ? `<p><a href="${post.bloggerUrl}">Originally published on Blogger</a></p>` : "";
      const finalBody = (bodyHtml + sourceLink).trim();

      const record: Record<string, unknown> = {
        title: post.title,
        slug: finalSlug,
        summary,
        body_html: finalBody,
        video_url: "",
        cover_image_url: coverUrl || "",
        cover_image_alt: post.images[0]?.alt || post.title,
        category_id: categoryId,
        author_id: defaultAuthor.id,
        status,
        featured: false,
        sponsored: false,
        sponsor_name: "",
        published_at: publishedAt,
        scheduled_for: null,
        reading_minutes: calculateReadingMinutes(finalBody),
        seo_title: seoTitle,
        seo_description: seoDesc,
        coin_tags: coinTags,
        created_by: adminUserId,
        created_at: post.created || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      // insert
      let newIdVal: string;
      if (isSupabaseConfigured()) {
        const { data: row, error } = await db().from("posts").insert(record).select("id").single();
        if (error) throw new Error(error.message);
        newIdVal = (row as { id: string }).id;
      } else {
        const store = await readLocalStore();
        newIdVal = newId();
        store.posts.push({ ...(record as unknown as PostRecord), id: newIdVal });
        await writeLocalStore(store);
      }

      existingSlugs.add(finalSlug);
      importedMap[post.bloggerId] = newIdVal;

      items.push({
        bloggerId: post.bloggerId,
        title: post.title,
        status: "imported",
        postId: newIdVal,
        slug: finalSlug,
        category: cat?.name,
        publishedAt,
        coverImage: coverUrl,
        imageError,
      });
    } catch (e) {
      items.push({
        bloggerId: bid,
        title: post.title,
        status: "failed",
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }

  await saveImported(importedMap);

  const summary: ImportSummary = {
    total: selectedIds.length,
    imported: items.filter((i) => i.status === "imported").length,
    skipped: items.filter((i) => i.status === "skipped").length,
    duplicates: items.filter((i) => i.status === "duplicate").length,
    failed: items.filter((i) => i.status === "failed").length,
    missingImages,
    unmatchedCategories,
    items,
    startedAt,
    finishedAt: new Date().toISOString(),
  };
  await (await import("./storage")).saveResults(summary);
  return summary;
}

function KEYWORD_HIT(labels: string[], slug: string): boolean {
  // reuse match logic minimally: check if any label keyword maps to slug
  const map: Record<string, string[]> = {
    regulation: ["regulation", "policy", "law", "tax", "legal", "fed", "rates", "compliance"],
    defi: ["defi", "stablecoin", "staking", "lending", "rwa", "liquidity", "yield"],
    markets: ["market", "price", "trading", "investing", "nasdaq", "etf", "futures", "chart", "forecast"],
    learn: ["learn", "guide", "beginner", "basics", "safety", "wallet", "security"],
    news: ["news"],
  };
  const kws = map[slug] ?? [];
  return labels.some((l) => kws.some((k) => l.toLowerCase().includes(k)));
}
