import "server-only";
import { cache } from "react";
import { assertBackendReady, isSupabaseConfigured } from "@/lib/backend";
import { createAdminClient } from "@/lib/supabase/admin";
import { readLocalStore, writeLocalStore } from "@/lib/local/store";
import type { Author, Category, Post, PostRecord } from "@/lib/types";

export const POST_SELECT =
  "id,title,slug,summary,body_html,video_url,cover_image_url,cover_image_alt,category_id,author_id,status,featured,sponsored,sponsor_name,published_at,scheduled_for,reading_minutes,seo_title,seo_description,coin_tags,created_by,created_at,updated_at,category:categories(id,name,slug,description),author:authors(id,user_id,name,slug,role_title,bio,avatar_url)";

export type DbError = { message?: string; code?: string; details?: string } | null;

export function db(): NonNullable<ReturnType<typeof createAdminClient>> {
  assertBackendReady();
  return createAdminClient();
}

export function fail(error: DbError, fallback: string): never {
  if (error) {
    console.error(`[data] ${fallback}:`, error.message ?? error);
    const friendly: Record<string, string> = {
      "23505": "That value already exists. Use a different slug or email.",
      "23503": "This item is still in use and cannot be deleted.",
      "23514": "Some values are not allowed. Check the form and try again.",
      "22P02": "Some values are not valid. Check the form and try again.",
    };
    throw new Error(friendly[error.code ?? ""] ?? fallback);
  }
  throw new Error(fallback);
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export function normalizePost(row: any): Post {
  const category = Array.isArray(row.category) ? (row.category[0] ?? null) : (row.category ?? null);
  const author = Array.isArray(row.author) ? (row.author[0] ?? null) : (row.author ?? null);
  return {
    ...(row as PostRecord),
    video_url: row.video_url ?? "",
    coin_tags: Array.isArray(row.coin_tags) ? row.coin_tags : [],
    category: category ? (category as Category) : null,
    author: author ? (author as Author) : null,
  };
}

export function attachLocalPost(post: PostRecord, store: { categories: Category[]; authors: Author[] }): Post {
  return {
    ...post,
    video_url: post.video_url ?? "",
    category: store.categories.find((category) => category.id === post.category_id) ?? null,
    author: store.authors.find((author) => author.id === post.author_id) ?? null,
  };
}

/** Move scheduled posts whose time has arrived into the published state. */
async function autoPublishScheduledImpl(): Promise<void> {
  assertBackendReady();
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const client = db();
    const { data, error } = await client
      .from("posts")
      .select("id,scheduled_for")
      .eq("status", "scheduled")
      .lte("scheduled_for", now);
    if (error) {
      console.error("[autoPublishScheduled]", error.message);
      return;
    }
    await Promise.all(
      (data ?? []).map((row) =>
        client
          .from("posts")
          .update({ status: "published", published_at: row.scheduled_for, scheduled_for: null })
          .eq("id", row.id)
          .eq("status", "scheduled"),
      ),
    );
    return;
  }

  const store = await readLocalStore();
  let changed = false;
  for (const post of store.posts) {
    if (post.status === "scheduled" && post.scheduled_for && post.scheduled_for <= now) {
      post.status = "published";
      post.published_at = post.scheduled_for;
      post.scheduled_for = null;
      post.updated_at = now;
      changed = true;
    }
  }
  if (changed) await writeLocalStore(store);
}

/** Run at most once per request, so pages do not repeat the same database work. */
export const autoPublishScheduled = cache(autoPublishScheduledImpl);

export function sortByPublishedDesc<T extends { published_at: string | null; created_at?: string; id?: string }>(posts: T[]): T[] {
  return [...posts].sort((a, b) => {
    const pub = (b.published_at ?? "").localeCompare(a.published_at ?? "");
    if (pub !== 0) return pub;
    const created = (b.created_at ?? "").localeCompare(a.created_at ?? "");
    if (created !== 0) return created;
    return (b.id ?? "").localeCompare(a.id ?? "");
  });
}
