import "server-only";
import { cache } from "react";
import { isSupabaseConfigured, assertBackendReady } from "@/lib/backend";
import { plainText } from "@/lib/content";
import { newId, readLocalStore, writeLocalStore } from "@/lib/local/store";
import { COIN_TAGS } from "@/lib/constants";
import {
  POST_SELECT,
  attachLocalPost,
  autoPublishScheduled,
  db,
  fail,
  normalizePost,
  sortByPublishedDesc,
} from "./core";
import type { Author, Category, Post, Video } from "@/lib/types";

export interface PostQuery {
  limit?: number;
  offset?: number;
  categoryId?: string;
  authorId?: string;
  excludeIds?: string[];
}

function nowIso() {
  return new Date().toISOString();
}

async function listPublishedPostsImpl(opts: PostQuery = {}): Promise<Post[]> {
  assertBackendReady();
  const { limit = 20, offset = 0, categoryId, authorId, excludeIds = [] } = opts;
  await autoPublishScheduled();
  const now = nowIso();

  if (isSupabaseConfigured()) {
    let query = db()
      .from("posts")
      .select(POST_SELECT)
      .eq("status", "published")
      .lte("published_at", now)
      .order("published_at", { ascending: false })
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(offset, offset + limit - 1);
    if (categoryId) query = query.eq("category_id", categoryId);
    if (authorId) query = query.eq("author_id", authorId);
    if (excludeIds.length) query = query.not("id", "in", `(${excludeIds.join(",")})`);
    const { data, error } = await query;
    if (error) fail(error, "Could not load stories.");
    return (data ?? []).map(normalizePost);
  }

  const store = await readLocalStore();
  const posts = store.posts
    .filter(
      (post) =>
        post.status === "published" &&
        Boolean(post.published_at) &&
        post.published_at! <= now &&
        (!categoryId || post.category_id === categoryId) &&
        (!authorId || post.author_id === authorId) &&
        !excludeIds.includes(post.id),
    )
    .sort((a, b) => {
      const pub = (b.published_at ?? "").localeCompare(a.published_at ?? "");
      if (pub !== 0) return pub;
      const created = (b.created_at ?? "").localeCompare(a.created_at ?? "");
      if (created !== 0) return created;
      return (b.id ?? "").localeCompare(a.id ?? "");
    })
    .slice(offset, offset + limit)
    .map((post) => attachLocalPost(post, store));
  return posts;
}

async function getFeaturedPostsImpl(limit = 4): Promise<Post[]> {
  assertBackendReady();
  if (isSupabaseConfigured()) {
    await autoPublishScheduled();
    const { data, error } = await db()
      .from("posts")
      .select(POST_SELECT)
      .eq("status", "published")
      .eq("featured", true)
      .lte("published_at", nowIso())
      .order("published_at", { ascending: false })
      .limit(limit);
    if (error) fail(error, "Could not load featured stories.");
    return (data ?? []).map(normalizePost);
  }

  await autoPublishScheduled();
  const store = await readLocalStore();
  const now = nowIso();
  return sortByPublishedDesc(
    store.posts.filter(
      (post) => post.status === "published" && post.featured && Boolean(post.published_at) && post.published_at! <= now,
    ),
  )
    .slice(0, limit)
    .map((post) => attachLocalPost(post, store));
}

async function getPostBySlugImpl(slug: string): Promise<Post | null> {
  assertBackendReady();
  await autoPublishScheduled();
  const now = nowIso();

  if (isSupabaseConfigured()) {
    const { data, error } = await db()
      .from("posts")
      .select(POST_SELECT)
      .eq("slug", slug)
      .eq("status", "published")
      .lte("published_at", now)
      .maybeSingle();
    if (error) fail(error, "Could not load this story.");
    return data ? normalizePost(data) : null;
  }

  const store = await readLocalStore();
  const post = store.posts.find(
    (item) => item.slug === slug && item.status === "published" && Boolean(item.published_at) && item.published_at! <= now,
  );
  return post ? attachLocalPost(post, store) : null;
}

export async function getRelatedPosts(post: Post, limit = 3): Promise<Post[]> {
  const sameCategory = await listPublishedPosts({
    categoryId: post.category_id,
    excludeIds: [post.id],
    limit,
  });
  if (sameCategory.length >= limit) return sameCategory;
  const fill = await listPublishedPosts({
    excludeIds: [post.id, ...sameCategory.map((item) => item.id)],
    limit: limit - sameCategory.length,
  });
  return [...sameCategory, ...fill].slice(0, limit);
}

async function searchPostsImpl(rawQuery: string, limit = 24): Promise<Post[]> {
  assertBackendReady();
  const q = rawQuery.trim().slice(0, 100);
  if (!q) return [];
  await autoPublishScheduled();
  const now = nowIso();

  if (isSupabaseConfigured()) {
    const client = db();
    const safe = q.replace(/[%,()"'\\]/g, " ").replace(/\s+/g, " ").trim();
    if (!safe) return [];
    const textQuery = client
      .from("posts")
      .select(POST_SELECT)
      .eq("status", "published")
      .lte("published_at", now)
      .or(`title.ilike.%${safe}%,summary.ilike.%${safe}%,body_html.ilike.%${safe}%`)
      .order("published_at", { ascending: false })
      .limit(limit);

    const upper = q.toUpperCase();
    const tagQuery = (COIN_TAGS as readonly string[]).includes(upper)
      ? client
          .from("posts")
          .select(POST_SELECT)
          .eq("status", "published")
          .lte("published_at", now)
          .contains("coin_tags", [upper])
          .order("published_at", { ascending: false })
          .limit(limit)
      : Promise.resolve({ data: [], error: null });

    const [textResult, tagResult] = await Promise.all([textQuery, tagQuery]);
    if (textResult.error) fail(textResult.error, "Search is not available right now.");
    if (tagResult.error) fail(tagResult.error, "Search is not available right now.");
    const merged = new Map<string, Post>();
    for (const row of [...(tagResult.data ?? []), ...(textResult.data ?? [])]) {
      const post = normalizePost(row);
      merged.set(post.id, post);
    }
    return sortByPublishedDesc([...merged.values()]).slice(0, limit);
  }

  const store = await readLocalStore();
  const needle = q.toLowerCase();
  const upper = q.toUpperCase();
  return sortByPublishedDesc(
    store.posts.filter((post) => {
      if (post.status !== "published" || !post.published_at || post.published_at > now) return false;
      const category = store.categories.find((item) => item.id === post.category_id);
      const author = store.authors.find((item) => item.id === post.author_id);
      const haystack = [post.title, post.summary, plainText(post.body_html), category?.name ?? "", author?.name ?? ""]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle) || post.coin_tags.includes(upper);
    }),
  )
    .slice(0, limit)
    .map((post) => attachLocalPost(post, store));
}

// ---------------------------------------------------------------------------
// Categories, authors and videos (public reads)
// ---------------------------------------------------------------------------
async function getCategoriesImpl(): Promise<Category[]> {
  assertBackendReady();
  if (isSupabaseConfigured()) {
    const { data, error } = await db().from("categories").select("id,name,slug,description,created_at").order("name");
    if (error) fail(error, "Could not load categories.");
    return (data ?? []) as Category[];
  }
  const store = await readLocalStore();
  return [...store.categories].sort((a, b) => a.name.localeCompare(b.name));
}

async function getCategoryBySlugImpl(slug: string): Promise<Category | null> {
  assertBackendReady();
  if (isSupabaseConfigured()) {
    const { data, error } = await db()
      .from("categories")
      .select("id,name,slug,description,created_at")
      .eq("slug", slug)
      .maybeSingle();
    if (error) fail(error, "Could not load this category.");
    return (data as Category) ?? null;
  }
  const store = await readLocalStore();
  return store.categories.find((category) => category.slug === slug) ?? null;
}

async function getAuthorsImpl(): Promise<Author[]> {
  assertBackendReady();
  if (isSupabaseConfigured()) {
    const { data, error } = await db()
      .from("authors")
      .select("id,user_id,name,slug,role_title,bio,avatar_url,created_at")
      .order("name");
    if (error) fail(error, "Could not load authors.");
    return (data ?? []) as Author[];
  }
  const store = await readLocalStore();
  return [...store.authors].sort((a, b) => a.name.localeCompare(b.name));
}

async function getAuthorBySlugImpl(slug: string): Promise<Author | null> {
  assertBackendReady();
  if (isSupabaseConfigured()) {
    const { data, error } = await db()
      .from("authors")
      .select("id,user_id,name,slug,role_title,bio,avatar_url,created_at")
      .eq("slug", slug)
      .maybeSingle();
    if (error) fail(error, "Could not load this author.");
    return (data as Author) ?? null;
  }
  const store = await readLocalStore();
  return store.authors.find((author) => author.slug === slug) ?? null;
}

async function getVideosImpl(): Promise<Video[]> {
  assertBackendReady();
  if (isSupabaseConfigured()) {
    const { data, error } = await db()
      .from("videos")
      .select("id,title,youtube_id,channel,description,duration_label,featured,published_at,created_at")
      .order("published_at", { ascending: false })
      .order("created_at", { ascending: false })
    if (error) fail(error, "Could not load videos.");
    return ((data ?? []) as Video[]).map((video) => ({ ...video, channel: video.channel ?? "" }));
  }
  const store = await readLocalStore();
  return [...store.videos].sort((a, b) => {
    const pub = (b.published_at ?? "").localeCompare(a.published_at ?? "");
    if (pub !== 0) return pub;
    return (b.created_at ?? "").localeCompare(a.created_at ?? "");
  });
}

// ---------------------------------------------------------------------------
// Post view tracking (used for "Top stories" ranking)
// ---------------------------------------------------------------------------
export async function recordPostView(postId: string): Promise<void> {
  if (!postId) return;
  try {
    assertBackendReady();
  } catch {
    return;
  }
  const now = nowIso();
  if (isSupabaseConfigured()) {
    try {
      await db().from("post_views").insert({ post_id: postId, viewed_at: now });
    } catch {
      // ignore view tracking failures
    }
    return;
  }
  try {
    const store = await readLocalStore();
    store.postViews = store.postViews ?? [];
    store.postViews.push({ id: newId(), post_id: postId, viewed_at: now });
    await writeLocalStore(store);
  } catch {
    // ignore view tracking failures
  }
}

async function getRecentPostViewCountsImpl(days = 3): Promise<Map<string, number>> {
  const counts = new Map<string, number>();
  try {
    assertBackendReady();
  } catch {
    return counts;
  }
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await db().from("post_views").select("post_id").gte("viewed_at", since);
      if (error) return counts;
      for (const row of data ?? []) {
        const id = (row as { post_id: string }).post_id;
        counts.set(id, (counts.get(id) ?? 0) + 1);
      }
    } catch {
      // ignore
    }
    return counts;
  }
  try {
    const store = await readLocalStore();
    for (const view of store.postViews ?? []) {
      if (view.viewed_at >= since) {
        counts.set(view.post_id, (counts.get(view.post_id) ?? 0) + 1);
      }
    }
  } catch {
    // ignore
  }
  return counts;
}

// Deduplicate reads within one request (for example metadata and page).
export const listPublishedPosts = cache(listPublishedPostsImpl);
export const getFeaturedPosts = cache(getFeaturedPostsImpl);
export const getPostBySlug = cache(getPostBySlugImpl);
export const searchPosts = cache(searchPostsImpl);
export const getCategories = cache(getCategoriesImpl);
export const getCategoryBySlug = cache(getCategoryBySlugImpl);
export const getAuthors = cache(getAuthorsImpl);
export const getAuthorBySlug = cache(getAuthorBySlugImpl);
export const getVideos = cache(getVideosImpl);
export const getRecentPostViewCounts = cache(getRecentPostViewCountsImpl);
