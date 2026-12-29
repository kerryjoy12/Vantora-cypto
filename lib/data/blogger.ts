import "server-only";
import { assertBackendReady, isSupabaseConfigured } from "@/lib/backend";
import { db } from "@/lib/data/core";
import { newId, readLocalStore, writeLocalStore } from "@/lib/local/store";
import type { BloggerImportedPost, BloggerSource, BloggerSyncRun } from "@/lib/types";

function nowIso() {
  return new Date().toISOString();
}

// ---------------------------------------------------------------------------
// Sources
// ---------------------------------------------------------------------------
export async function listBloggerSources(): Promise<BloggerSource[]> {
  assertBackendReady();
  if (isSupabaseConfigured()) {
    const { data, error } = await db().from("blogger_sources").select("*").order("created_at");
    if (error) throw new Error(error.message);
    return (data ?? []) as BloggerSource[];
  }
  const store = await readLocalStore();
  return [...store.bloggerSources].sort((a, b) => a.created_at.localeCompare(b.created_at));
}

export async function getBloggerSource(id: string): Promise<BloggerSource | null> {
  assertBackendReady();
  if (isSupabaseConfigured()) {
    const { data, error } = await db().from("blogger_sources").select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as BloggerSource) ?? null;
  }
  const store = await readLocalStore();
  return store.bloggerSources.find((s) => s.id === id) ?? null;
}

export async function createBloggerSource(input: {
  name: string;
  site_url: string;
  feed_url: string;
  enabled?: boolean;
}): Promise<BloggerSource> {
  assertBackendReady();
  const now = nowIso();
  const source: BloggerSource = {
    id: newId(),
    name: input.name,
    site_url: input.site_url,
    feed_url: input.feed_url,
    enabled: input.enabled ?? true,
    status: "untested",
    last_sync_at: null,
    last_success_at: null,
    last_error: null,
    detected_count: 0,
    imported_count: 0,
    failed_count: 0,
    duplicate_count: 0,
    checkpoint: null,
    created_at: now,
    updated_at: now,
  };

  if (isSupabaseConfigured()) {
    const { data, error } = await db().from("blogger_sources").insert(source).select("*").single();
    if (error) throw new Error(error.message);
    return data as BloggerSource;
  }
  const store = await readLocalStore();
  store.bloggerSources.push(source);
  await writeLocalStore(store);
  return source;
}

export async function updateBloggerSource(id: string, patch: Partial<BloggerSource>): Promise<BloggerSource> {
  assertBackendReady();
  const now = nowIso();
  if (isSupabaseConfigured()) {
    const { data, error } = await db()
      .from("blogger_sources")
      .update({ ...patch, updated_at: now })
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as BloggerSource;
  }
  const store = await readLocalStore();
  const target = store.bloggerSources.find((s) => s.id === id);
  if (!target) throw new Error("Source not found.");
  Object.assign(target, patch, { updated_at: now });
  await writeLocalStore(store);
  return target;
}

export async function deleteBloggerSource(id: string): Promise<void> {
  assertBackendReady();
  if (isSupabaseConfigured()) {
    const { error } = await db().from("blogger_sources").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = await readLocalStore();
  store.bloggerSources = store.bloggerSources.filter((s) => s.id !== id);
  store.bloggerSyncRuns = store.bloggerSyncRuns.filter((r) => r.source_id !== id);
  store.bloggerImportedPosts = store.bloggerImportedPosts.filter((p) => p.source_id !== id);
  await writeLocalStore(store);
}

// ---------------------------------------------------------------------------
// Sync runs
// ---------------------------------------------------------------------------
export async function listSyncRuns(sourceId?: string): Promise<BloggerSyncRun[]> {
  assertBackendReady();
  if (isSupabaseConfigured()) {
    let q = db().from("blogger_sync_runs").select("*").order("started_at", { ascending: false });
    if (sourceId) q = q.eq("source_id", sourceId);
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    return (data ?? []) as BloggerSyncRun[];
  }
  const store = await readLocalStore();
  let runs = [...store.bloggerSyncRuns];
  if (sourceId) runs = runs.filter((r) => r.source_id === sourceId);
  return runs.sort((a, b) => b.started_at.localeCompare(a.started_at));
}

export async function createSyncRun(sourceId: string): Promise<BloggerSyncRun> {
  assertBackendReady();
  const run: BloggerSyncRun = {
    id: newId(),
    source_id: sourceId,
    started_at: nowIso(),
    finished_at: null,
    status: "running",
    detected: 0,
    imported: 0,
    duplicates: 0,
    failed: 0,
    error: null,
    log: [],
  };
  if (isSupabaseConfigured()) {
    const { data, error } = await db().from("blogger_sync_runs").insert(run).select("*").single();
    if (error) throw new Error(error.message);
    return data as BloggerSyncRun;
  }
  const store = await readLocalStore();
  store.bloggerSyncRuns.push(run);
  await writeLocalStore(store);
  return run;
}

export async function updateSyncRun(id: string, patch: Partial<BloggerSyncRun>): Promise<void> {
  assertBackendReady();
  if (isSupabaseConfigured()) {
    const { error } = await db().from("blogger_sync_runs").update(patch).eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = await readLocalStore();
  const target = store.bloggerSyncRuns.find((r) => r.id === id);
  if (!target) return;
  Object.assign(target, patch);
  await writeLocalStore(store);
}

// ---------------------------------------------------------------------------
// Imported posts
// ---------------------------------------------------------------------------
export async function findImportedPost(sourceId: string, bloggerPostId: string): Promise<BloggerImportedPost | null> {
  assertBackendReady();
  if (isSupabaseConfigured()) {
    const { data, error } = await db()
      .from("blogger_imported_posts")
      .select("*")
      .eq("source_id", sourceId)
      .eq("blogger_post_id", bloggerPostId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as BloggerImportedPost) ?? null;
  }
  const store = await readLocalStore();
  return store.bloggerImportedPosts.find((p) => p.source_id === sourceId && p.blogger_post_id === bloggerPostId) ?? null;
}

export async function saveImportedPost(record: BloggerImportedPost): Promise<void> {
  assertBackendReady();
  if (isSupabaseConfigured()) {
    const { error } = await db().from("blogger_imported_posts").upsert(record);
    if (error) throw new Error(error.message);
    return;
  }
  const store = await readLocalStore();
  const idx = store.bloggerImportedPosts.findIndex((p) => p.id === record.id);
  if (idx >= 0) store.bloggerImportedPosts[idx] = record;
  else store.bloggerImportedPosts.push(record);
  await writeLocalStore(store);
}

export async function listImportedPosts(sourceId?: string): Promise<BloggerImportedPost[]> {
  assertBackendReady();
  if (isSupabaseConfigured()) {
    let q = db().from("blogger_imported_posts").select("*").order("imported_at", { ascending: false });
    if (sourceId) q = q.eq("source_id", sourceId);
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    return (data ?? []) as BloggerImportedPost[];
  }
  const store = await readLocalStore();
  let rows = [...store.bloggerImportedPosts];
  if (sourceId) rows = rows.filter((r) => r.source_id === sourceId);
  return rows.sort((a, b) => b.imported_at.localeCompare(a.imported_at));
}
