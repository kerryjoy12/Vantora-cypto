import "server-only";
import { isSupabaseConfigured } from "@/lib/backend";
import { db } from "@/lib/data/core";
import { newId, readLocalStore, writeLocalStore } from "@/lib/local/store";
import { getCategories, getAuthors } from "@/lib/data/public";
import { matchCategory, extractCoinTags } from "./match";
import { sanitizePostHtml, plainText, calculateReadingMinutes, slugify } from "@/lib/content";
import { fetchFeed, parseFeed, type FeedEntry } from "./feed";
import {
  getBloggerSource,
  updateBloggerSource,
  createSyncRun,
  updateSyncRun,
  findImportedPost,
  saveImportedPost,
} from "@/lib/data/blogger";
import type { Category, Author, PostRecord } from "@/lib/types";
import { r2Put } from "@/lib/storage/r2";

interface SyncResult {
  sourceId: string;
  detected: number;
  imported: number;
  duplicates: number;
  failed: number;
  error: string | null;
}

function safeFileName(name: string): string {
  return name.replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 120);
}

async function downloadCover(url: string, bloggerId: string): Promise<{ localPath: string | null; error?: string }> {
  try {
    if (!/^https?:\/\//i.test(url)) return { localPath: null, error: "Not a remote URL" };
    const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) return { localPath: null, error: `HTTP ${res.status}` };
    const buf = new Uint8Array(await res.arrayBuffer());
    if (buf.length === 0) return { localPath: null, error: "Empty image" };
    const extMatch = url.match(/\.(jpe?g|png|webp|avif|gif)(\?|$)/i);
    const ext = extMatch ? `.${extMatch[1].toLowerCase().replace("jpeg", "jpg")}` : ".jpg";
    const name = safeFileName(`blogger-${bloggerId.slice(-8)}-cover${ext}`);
    const key = await r2Put(name, buf, `image/${ext.replace(".", "")}`);
    if (key) return { localPath: `/uploads/${name}` };
    // Cloudflare R2 is not available: keep the remote URL instead of writing to disk.
    return { localPath: null };
  } catch (e) {
    return { localPath: null, error: e instanceof Error ? e.message : String(e) };
  }
}

function firstParagraph(html: string): string {
  const m = html.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  return m ? plainText(m[1]) : plainText(html).slice(0, 280);
}

function toIsoDate(value: string | null): string | null {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

async function existingSlugs(): Promise<Set<string>> {
  const set = new Set<string>();
  if (isSupabaseConfigured()) {
    const { data } = await db().from("posts").select("slug");
    for (const r of data ?? []) set.add((r as { slug: string }).slug);
  } else {
    const store = await readLocalStore();
    for (const p of store.posts) set.add(p.slug);
  }
  return set;
}

async function insertPost(record: Record<string, unknown>): Promise<string> {
  if (isSupabaseConfigured()) {
    const { data: row, error } = await db().from("posts").insert(record).select("id").single();
    if (error) throw new Error(error.message);
    return (row as { id: string }).id;
  }
  const store = await readLocalStore();
  const id = newId();
  store.posts.push({ ...(record as unknown as PostRecord), id });
  await writeLocalStore(store);
  return id;
}

export async function syncSource(sourceId: string): Promise<SyncResult> {
  const source = await getBloggerSource(sourceId);
  if (!source) throw new Error("Source not found.");
  if (!source.enabled) {
    return { sourceId, detected: 0, imported: 0, duplicates: 0, failed: 0, error: "Source is disabled." };
  }

  const run = await createSyncRun(sourceId);
  const log: string[] = [];
  let detected = 0;
  let imported = 0;
  let duplicates = 0;
  let failed = 0;
  let error: string | null = null;

  try {
    const categories: Category[] = await getCategories();
    const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
    const categoryCounts = new Map<string, number>();
    const authors: Author[] = await getAuthors();
    const defaultAuthor = authors[0];
    if (!defaultAuthor) throw new Error("No author exists. Create an author first.");

    const xml = await fetchFeed(source.feed_url);
    const entries: FeedEntry[] = parseFeed(xml);
    detected = entries.length;
    log.push(`Fetched ${entries.length} entries from feed.`);

    const slugs = await existingSlugs();

    for (const entry of entries) {
      // duplicate check
      const existing = await findImportedPost(sourceId, entry.id);
      if (existing) {
        duplicates++;
        continue;
      }

      try {
        const { categoryId, matchedBy, matchedLabel } = matchCategory(entry.labels, categories, {
          title: entry.title,
          body: plainText(entry.content),
        });
        if (!categoryId) {
          failed++;
          log.push(`No category for "${entry.title}"`);
          await saveImportedPost({
            id: newId(),
            source_id: sourceId,
            blogger_post_id: entry.id,
            post_id: "",
            original_url: entry.url,
            imported_at: new Date().toISOString(),
            status: "failed",
            error: "No category available",
          });
          continue;
        }
        const categoryName = categoryNames.get(categoryId) ?? "Unknown";
        categoryCounts.set(categoryName, (categoryCounts.get(categoryName) ?? 0) + 1);
        if (matchedBy === "fallback") {
          log.push(`Category mismatch: "${entry.title}" had no matching label or keyword; sorted to ${categoryName}.`);
        } else if (matchedBy === "keyword" && matchedLabel) {
          log.push(`Sorted "${entry.title}" to ${categoryName} by label "${matchedLabel}".`);
        }

        const slug = slugify(entry.title);
        let finalSlug = slug;
        let counter = 2;
        while (slugs.has(finalSlug)) {
          finalSlug = `${slug}-${counter}`;
          counter++;
        }

        const firstImg = entry.images[0]?.src ?? "";
        let coverUrl = firstImg;
        let imageError: string | undefined;
        if (firstImg) {
          const dl = await downloadCover(firstImg, entry.id);
          if (dl.localPath) coverUrl = dl.localPath;
          else imageError = dl.error;
        } else {
          imageError = "No image in post";
        }

        const bodyHtml = sanitizePostHtml(entry.content);
        const summary = (firstParagraph(bodyHtml)).slice(0, 500);
        const seoTitle = (entry.title || "").slice(0, 70);
        const seoDesc = (summary).slice(0, 170);
        const coinTags = extractCoinTags(entry.labels);
        const publishedIso = toIsoDate(entry.published) || new Date().toISOString();
        const status = "published";

        const finalBody = bodyHtml.trim();

        const record: Record<string, unknown> = {
          title: entry.title,
          slug: finalSlug,
          summary,
          body_html: finalBody,
          video_url: "",
          cover_image_url: coverUrl || "",
          cover_image_alt: entry.images[0]?.alt || entry.title,
          category_id: categoryId,
          author_id: defaultAuthor.id,
          status,
          featured: false,
          sponsored: false,
          sponsor_name: "",
          published_at: publishedIso,
          scheduled_for: null,
          reading_minutes: calculateReadingMinutes(finalBody),
          seo_title: seoTitle,
          seo_description: seoDesc,
          coin_tags: coinTags,
          created_by: null,
          created_at: entry.published ? publishedIso : new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        const newIdVal = await insertPost(record);
        slugs.add(finalSlug);

        await saveImportedPost({
          id: newId(),
          source_id: sourceId,
          blogger_post_id: entry.id,
          post_id: newIdVal,
          original_url: entry.url,
          imported_at: new Date().toISOString(),
          status: "imported",
          error: imageError ?? null,
        });

        imported++;
      } catch (e) {
        failed++;
        const msg = e instanceof Error ? e.message : String(e);
        log.push(`Failed "${entry.title}": ${msg}`);
        await saveImportedPost({
          id: newId(),
          source_id: sourceId,
          blogger_post_id: entry.id,
          post_id: "",
          original_url: entry.url,
          imported_at: new Date().toISOString(),
          status: "failed",
          error: msg,
        });
      }
    }

    // checkpoint: max published date
    const dates = entries.map((e) => toIsoDate(e.published)).filter(Boolean) as string[];
    const checkpoint = dates.length ? dates.sort().pop()! : source.checkpoint;

    await updateBloggerSource(sourceId, {
      status: failed > 0 && imported === 0 ? "error" : "connected",
      last_sync_at: new Date().toISOString(),
      last_success_at: new Date().toISOString(),
      last_error: null,
      detected_count: source.detected_count + detected,
      imported_count: source.imported_count + imported,
      failed_count: source.failed_count + failed,
      duplicate_count: source.duplicate_count + duplicates,
      checkpoint,
    });

    if (categoryCounts.size > 0) {
      const summary = Array.from(categoryCounts.entries())
        .map(([name, count]) => `${name}=${count}`)
        .join(", ");
      log.push(`Categories: ${summary}`);
    }
    log.push(`Done: detected=${detected} imported=${imported} duplicates=${duplicates} failed=${failed}`);
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
    log.push(`Source error: ${error}`);
    await updateBloggerSource(sourceId, {
      status: "error",
      last_sync_at: new Date().toISOString(),
      last_error: error,
    });
  }

  await updateSyncRun(run.id, {
    finished_at: new Date().toISOString(),
    status: error ? "failed" : (failed > 0 ? "partial" : "success"),
    detected,
    imported,
    duplicates,
    failed,
    error,
    log,
  });

  return { sourceId, detected, imported, duplicates, failed, error };
}

export async function syncAllSources(): Promise<SyncResult[]> {
  const sources = await (await import("@/lib/data/blogger")).listBloggerSources();
  const enabled = sources.filter((s) => s.enabled);
  const results: SyncResult[] = [];
  for (const s of enabled) {
    try {
      results.push(await syncSource(s.id));
    } catch (e) {
      results.push({
        sourceId: s.id,
        detected: 0,
        imported: 0,
        duplicates: 0,
        failed: 0,
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }
  return results;
}

export async function testSource(sourceId: string): Promise<{ ok: boolean; count: number; error?: string }> {
  const source = await getBloggerSource(sourceId);
  if (!source) return { ok: false, count: 0, error: "Source not found." };
  const { testFeedUrl } = await import("./feed");
  const res = await testFeedUrl(source.feed_url);
  await updateBloggerSource(sourceId, {
    status: res.ok ? "connected" : "error",
    last_error: res.ok ? null : (res.error ?? "Connection failed"),
  });
  return res;
}
