import "server-only";
import { isSupabaseConfigured } from "@/lib/backend";
import { plainText } from "@/lib/content";
import { newId, readLocalStore, writeLocalStore } from "@/lib/local/store";
import type { SessionUser } from "@/lib/auth";
import type {
  Author,
  AuthorInput,
  Category,
  CategoryInput,
  Post,
  PostInput,
  PostRecord,
  PostStatus,
  Profile,
  Subscriber,
  UserRole,
  Video,
  VideoInput,
} from "@/lib/types";
import { POST_SELECT, attachLocalPost, autoPublishScheduled, db, fail, normalizePost } from "./core";

function assertApproved(user: SessionUser) {
  if (!user?.id || !user.approved) throw new Error("Your account is not approved.");
}

function assertAdmin(user: SessionUser) {
  assertApproved(user);
  if (user.role !== "admin") throw new Error("Only an admin can do that.");
}

function canManagePost(user: SessionUser, post: Pick<PostRecord, "created_by" | "status">): boolean {
  if (user.role === "admin") return true;
  return post.created_by === user.id && post.status === "draft";
}

function nowIso() {
  return new Date().toISOString();
}

async function getLinkedAuthor(user: SessionUser): Promise<Author> {
  if (isSupabaseConfigured()) {
    const { data, error } = await db()
      .from("authors")
      .select("id,user_id,name,slug,role_title,bio,avatar_url,created_at")
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) fail(error, "Could not check your author profile.");
    if (!data) throw new Error("Your login is not linked to an author yet. Ask an admin to link one in Authors.");
    return data as Author;
  }
  const store = await readLocalStore();
  const author = store.authors.find((item) => item.user_id === user.id);
  if (!author) throw new Error("Your login is not linked to an author yet. Ask an admin to link one in Authors.");
  return author;
}

async function assertCategoryExists(id: string) {
  if (isSupabaseConfigured()) {
    const { data } = await db().from("categories").select("id").eq("id", id).maybeSingle();
    if (!data) throw new Error("Choose a valid category.");
  } else {
    const store = await readLocalStore();
    if (!store.categories.some((item) => item.id === id)) throw new Error("Choose a valid category.");
  }
}

async function assertAuthorExists(id: string) {
  if (isSupabaseConfigured()) {
    const { data } = await db().from("authors").select("id").eq("id", id).maybeSingle();
    if (!data) throw new Error("Choose a valid author.");
  } else {
    const store = await readLocalStore();
    if (!store.authors.some((item) => item.id === id)) throw new Error("Choose a valid author.");
  }
}

// ---------------------------------------------------------------------------
// Admin posts
// ---------------------------------------------------------------------------
export async function listAdminPosts(user: SessionUser): Promise<Post[]> {
  assertApproved(user);
  await autoPublishScheduled();
  if (isSupabaseConfigured()) {
    let query = db().from("posts").select(POST_SELECT).order("updated_at", { ascending: false });
    if (user.role !== "admin") {
      query = query.eq("created_by", user.id).eq("status", "draft");
    }
    const { data, error } = await query;
    if (error) fail(error, "Could not load posts.");
    return (data ?? []).map(normalizePost);
  }
  const store = await readLocalStore();
  return store.posts
    .filter((post) => (user.role === "admin" ? true : post.created_by === user.id && post.status === "draft"))
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .map((post) => attachLocalPost(post, store));
}

export async function getAdminPost(user: SessionUser, id: string): Promise<Post | null> {
  assertApproved(user);
  if (isSupabaseConfigured()) {
    const { data, error } = await db().from("posts").select(POST_SELECT).eq("id", id).maybeSingle();
    if (error) fail(error, "Could not load this post.");
    if (!data) return null;
    const post = normalizePost(data);
    return canManagePost(user, post) ? post : null;
  }
  const store = await readLocalStore();
  const post = store.posts.find((item) => item.id === id);
  if (!post || !canManagePost(user, post)) return null;
  return attachLocalPost(post, store);
}

async function assertSlugFree(slug: string, excludeId?: string) {
  if (isSupabaseConfigured()) {
    let query = db().from("posts").select("id").eq("slug", slug);
    if (excludeId) query = query.neq("id", excludeId);
    const { data } = await query.maybeSingle();
    if (data) throw new Error("A post with this slug already exists. Change the slug and try again.");
  } else {
    const store = await readLocalStore();
    if (store.posts.some((post) => post.slug === slug && post.id !== excludeId)) {
      throw new Error("A post with this slug already exists. Change the slug and try again.");
    }
  }
}

function publishedAtFor(status: PostStatus, existing?: PostRecord): string | null {
  if (status !== "published") return null;
  if (existing?.status === "published" && existing.published_at) return existing.published_at;
  return nowIso();
}

export async function createPost(user: SessionUser, input: PostInput): Promise<Post> {
  assertApproved(user);
  const data: PostInput = { ...input, video_url: input.video_url ?? "" };

  if (user.role !== "admin") {
    const author = await getLinkedAuthor(user);
    data.status = "draft";
    data.featured = false;
    data.sponsored = false;
    data.sponsor_name = "";
    data.author_id = author.id;
    data.scheduled_for = null;
  }
  await assertCategoryExists(data.category_id);
  await assertAuthorExists(data.author_id);
  await assertSlugFree(data.slug);
  data.published_at = publishedAtFor(data.status);
  if (data.status !== "scheduled") data.scheduled_for = null;

  if (isSupabaseConfigured()) {
    const { data: row, error } = await db()
      .from("posts")
      .insert({
        ...data,
        video_url: data.video_url ?? "",
        created_by: user.id,
        created_at: nowIso(),
        updated_at: nowIso(),
      })
      .select(POST_SELECT)
      .single();
    if (error) fail(error, "Could not save the post.");
    return normalizePost(row);
  }

  const store = await readLocalStore();
  const now = nowIso();
  const post: PostRecord = {
    ...data,
    video_url: data.video_url ?? "",
    id: newId(),
    created_by: user.id,
    created_at: now,
    updated_at: now,
  };
  store.posts.push(post);
  await writeLocalStore(store);
  return attachLocalPost(post, store);
}

export async function updatePost(user: SessionUser, id: string, input: PostInput): Promise<Post> {
  assertApproved(user);
  const existing = await getAdminPost(user, id);
  if (!existing) throw new Error("Post not found, or you do not have access to it.");

  const data: PostInput = { ...input, video_url: input.video_url ?? "" };
  if (user.role !== "admin") {
    const author = await getLinkedAuthor(user);
    data.status = "draft";
    data.featured = existing.featured && false;
    data.sponsored = false;
    data.sponsor_name = "";
    data.author_id = author.id;
    data.scheduled_for = null;
  }
  await assertCategoryExists(data.category_id);
  await assertAuthorExists(data.author_id);
  await assertSlugFree(data.slug, id);
  data.published_at = publishedAtFor(data.status, existing);
  if (data.status !== "scheduled") data.scheduled_for = null;

  if (isSupabaseConfigured()) {
    const { data: row, error } = await db()
      .from("posts")
      .update({ ...data, video_url: data.video_url ?? "", updated_at: nowIso() })
      .eq("id", id)
      .select(POST_SELECT)
      .single();
    if (error) fail(error, "Could not save the post.");
    return normalizePost(row);
  }

  const store = await readLocalStore();
  const index = store.posts.findIndex((post) => post.id === id);
  if (index === -1) throw new Error("Post not found.");
  const updated: PostRecord = {
    ...store.posts[index],
    ...data,
    video_url: data.video_url ?? "",
    id,
    updated_at: nowIso(),
  };
  store.posts[index] = updated;
  await writeLocalStore(store);
  return attachLocalPost(updated, store);
}

export async function deletePost(user: SessionUser, id: string): Promise<void> {
  assertApproved(user);
  const existing = await getAdminPost(user, id);
  if (!existing) throw new Error("Post not found, or you do not have access to it.");
  if (isSupabaseConfigured()) {
    const { error } = await db().from("posts").delete().eq("id", id);
    if (error) fail(error, "Could not delete the post.");
    return;
  }
  const store = await readLocalStore();
  store.posts = store.posts.filter((post) => post.id !== id);
  await writeLocalStore(store);
}

export async function setPostStatus(
  user: SessionUser,
  id: string,
  status: PostStatus,
  scheduledFor?: string | null,
): Promise<Post> {
  assertAdmin(user);
  const existing = await getAdminPost(user, id);
  if (!existing) throw new Error("Post not found.");
  if (status !== "draft") {
    const missing =
      existing.summary.trim().length < 20 ||
      plainText(existing.body_html).length < 80 ||
      !existing.cover_image_url ||
      existing.cover_image_alt.trim().length < 5;
    if (missing) {
      throw new Error("This post is not ready. Open the editor and add a summary, body, cover image and image description first.");
    }
    if (existing.sponsored && existing.sponsor_name.trim().length < 2) {
      throw new Error("This sponsored post needs a sponsor name first.");
    }
  }
  let scheduled: string | null = null;
  if (status === "scheduled") {
    const date = scheduledFor ? new Date(scheduledFor) : null;
    if (!date || Number.isNaN(date.getTime()) || date.getTime() <= Date.now() + 30_000) {
      throw new Error("Choose a schedule time in the future (UTC).");
    }
    scheduled = date.toISOString();
  }
  const publishedAt = publishedAtFor(status, existing);
  const updatedAt = nowIso();

  if (isSupabaseConfigured()) {
    const { data: row, error } = await db()
      .from("posts")
      .update({ status, scheduled_for: scheduled, published_at: publishedAt, updated_at: updatedAt })
      .eq("id", id)
      .select(POST_SELECT)
      .single();
    if (error) fail(error, "Could not update the post status.");
    return normalizePost(row);
  }
  const store = await readLocalStore();
  const post = store.posts.find((item) => item.id === id);
  if (!post) throw new Error("Post not found.");
  post.status = status;
  post.scheduled_for = scheduled;
  post.published_at = publishedAt;
  post.updated_at = updatedAt;
  await writeLocalStore(store);
  return attachLocalPost(post, store);
}

export async function toggleFeatured(user: SessionUser, id: string, featured: boolean): Promise<Post> {
  assertAdmin(user);
  const existing = await getAdminPost(user, id);
  if (!existing) throw new Error("Post not found.");
  if (featured && existing.status !== "published") {
    throw new Error("Publish the post before adding it to the homepage slider.");
  }
  return setPostFields(existing, { featured });
}

async function setPostFields(post: Post, fields: Partial<PostRecord>): Promise<Post> {
  if (isSupabaseConfigured()) {
    const { data: row, error } = await db()
      .from("posts")
      .update({ ...fields, updated_at: nowIso() })
      .eq("id", post.id)
      .select(POST_SELECT)
      .single();
    if (error) fail(error, "Could not update the post.");
    return normalizePost(row);
  }
  const store = await readLocalStore();
  const target = store.posts.find((item) => item.id === post.id);
  if (!target) throw new Error("Post not found.");
  Object.assign(target, fields, { updated_at: nowIso() });
  await writeLocalStore(store);
  return attachLocalPost(target, store);
}

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------
export async function createCategory(user: SessionUser, input: CategoryInput): Promise<Category> {
  assertAdmin(user);
  if (isSupabaseConfigured()) {
    const { data, error } = await db().from("categories").insert(input).select("*").single();
    if (error) {
      if (error.code === "23505") throw new Error("A category with this slug already exists.");
      fail(error, "Could not save the category.");
    }
    return data as Category;
  }
  const store = await readLocalStore();
  if (store.categories.some((item) => item.slug === input.slug)) throw new Error("A category with this slug already exists.");
  const category: Category = { ...input, id: newId(), created_at: nowIso() };
  store.categories.push(category);
  await writeLocalStore(store);
  return category;
}

export async function updateCategory(user: SessionUser, id: string, input: CategoryInput): Promise<Category> {
  assertAdmin(user);
  if (isSupabaseConfigured()) {
    const { data, error } = await db().from("categories").update(input).eq("id", id).select("*").single();
    if (error) {
      if (error.code === "23505") throw new Error("A category with this slug already exists.");
      fail(error, "Could not save the category.");
    }
    return data as Category;
  }
  const store = await readLocalStore();
  const category = store.categories.find((item) => item.id === id);
  if (!category) throw new Error("Category not found.");
  if (store.categories.some((item) => item.slug === input.slug && item.id !== id)) {
    throw new Error("A category with this slug already exists.");
  }
  Object.assign(category, input);
  await writeLocalStore(store);
  return category;
}

export async function deleteCategory(user: SessionUser, id: string): Promise<void> {
  assertAdmin(user);
  if (isSupabaseConfigured()) {
    const { error } = await db().from("categories").delete().eq("id", id);
    if (error) {
      if (error.code === "23503") throw new Error("This category still has posts. Move or delete those posts first.");
      fail(error, "Could not delete the category.");
    }
    return;
  }
  const store = await readLocalStore();
  if (store.posts.some((post) => post.category_id === id)) {
    throw new Error("This category still has posts. Move or delete those posts first.");
  }
  store.categories = store.categories.filter((item) => item.id !== id);
  await writeLocalStore(store);
}

// ---------------------------------------------------------------------------
// Authors
// ---------------------------------------------------------------------------
export async function createAuthor(user: SessionUser, input: AuthorInput): Promise<Author> {
  assertAdmin(user);
  const payload = { ...input, user_id: input.user_id || null };
  if (isSupabaseConfigured()) {
    const { data, error } = await db().from("authors").insert(payload).select("*").single();
    if (error) {
      if (error.code === "23505") throw new Error("That author slug or linked login is already in use.");
      fail(error, "Could not save the author.");
    }
    return data as Author;
  }
  const store = await readLocalStore();
  if (store.authors.some((item) => item.slug === payload.slug)) throw new Error("An author with this slug already exists.");
  if (payload.user_id && store.authors.some((item) => item.user_id === payload.user_id)) {
    throw new Error("That login is already linked to another author.");
  }
  if (payload.user_id && !store.users.some((item) => item.id === payload.user_id)) {
    throw new Error("That linked login does not exist.");
  }
  const author: Author = { ...payload, id: newId(), created_at: nowIso() };
  store.authors.push(author);
  await writeLocalStore(store);
  return author;
}

export async function updateAuthor(user: SessionUser, id: string, input: AuthorInput): Promise<Author> {
  assertAdmin(user);
  const payload = { ...input, user_id: input.user_id || null };
  if (isSupabaseConfigured()) {
    const { data, error } = await db().from("authors").update(payload).eq("id", id).select("*").single();
    if (error) {
      if (error.code === "23505") throw new Error("That author slug or linked login is already in use.");
      fail(error, "Could not save the author.");
    }
    return data as Author;
  }
  const store = await readLocalStore();
  const author = store.authors.find((item) => item.id === id);
  if (!author) throw new Error("Author not found.");
  if (store.authors.some((item) => item.slug === payload.slug && item.id !== id)) throw new Error("An author with this slug already exists.");
  if (payload.user_id && store.authors.some((item) => item.user_id === payload.user_id && item.id !== id)) {
    throw new Error("That login is already linked to another author.");
  }
  if (payload.user_id && !store.users.some((item) => item.id === payload.user_id)) {
    throw new Error("That linked login does not exist.");
  }
  Object.assign(author, payload);
  await writeLocalStore(store);
  return author;
}

export async function deleteAuthor(user: SessionUser, id: string): Promise<void> {
  assertAdmin(user);
  if (isSupabaseConfigured()) {
    const { error } = await db().from("authors").delete().eq("id", id);
    if (error) {
      if (error.code === "23503") throw new Error("This author still has posts. Reassign or delete those posts first.");
      fail(error, "Could not delete the author.");
    }
    return;
  }
  const store = await readLocalStore();
  if (store.posts.some((post) => post.author_id === id)) {
    throw new Error("This author still has posts. Reassign or delete those posts first.");
  }
  store.authors = store.authors.filter((item) => item.id !== id);
  await writeLocalStore(store);
}

// ---------------------------------------------------------------------------
// Videos
// ---------------------------------------------------------------------------
export async function createVideo(user: SessionUser, input: VideoInput): Promise<Video> {
  assertAdmin(user);
  if (isSupabaseConfigured()) {
    if (input.featured) await db().from("videos").update({ featured: false }).eq("featured", true);
    const { data, error } = await db().from("videos").insert(input).select("*").single();
    if (error) fail(error, "Could not save the video.");
    return data as Video;
  }
  const store = await readLocalStore();
  if (input.featured) store.videos.forEach((video) => (video.featured = false));
  const video: Video = { ...input, id: newId(), created_at: nowIso() };
  store.videos.push(video);
  await writeLocalStore(store);
  return video;
}

export async function updateVideo(user: SessionUser, id: string, input: VideoInput): Promise<Video> {
  assertAdmin(user);
  if (isSupabaseConfigured()) {
    if (input.featured) await db().from("videos").update({ featured: false }).eq("featured", true).neq("id", id);
    const { data, error } = await db().from("videos").update(input).eq("id", id).select("*").single();
    if (error) fail(error, "Could not save the video.");
    return data as Video;
  }
  const store = await readLocalStore();
  const video = store.videos.find((item) => item.id === id);
  if (!video) throw new Error("Video not found.");
  if (input.featured) store.videos.forEach((item) => (item.featured = false));
  Object.assign(video, input);
  await writeLocalStore(store);
  return video;
}

export async function deleteVideo(user: SessionUser, id: string): Promise<void> {
  assertAdmin(user);
  if (isSupabaseConfigured()) {
    const { error } = await db().from("videos").delete().eq("id", id);
    if (error) fail(error, "Could not delete the video.");
    return;
  }
  const store = await readLocalStore();
  store.videos = store.videos.filter((item) => item.id !== id);
  await writeLocalStore(store);
}

// ---------------------------------------------------------------------------
// Newsletter subscribers
// ---------------------------------------------------------------------------
export async function addSubscriber(email: string): Promise<void> {
  const clean = email.trim().toLowerCase();
  if (isSupabaseConfigured()) {
    const { error } = await db().from("subscribers").insert({ email: clean });
    if (error) {
      if (error.code === "23505") throw new Error("This email is already subscribed.");
      fail(error, "Could not subscribe right now. Try again later.");
    }
    return;
  }
  const store = await readLocalStore();
  if (store.subscribers.some((item) => item.email === clean)) throw new Error("This email is already subscribed.");
  store.subscribers.push({ id: newId(), email: clean, created_at: nowIso() });
  await writeLocalStore(store);
}

export async function listSubscribers(user: SessionUser): Promise<Subscriber[]> {
  assertAdmin(user);
  if (isSupabaseConfigured()) {
    const { data, error } = await db().from("subscribers").select("id,email,created_at").order("created_at", { ascending: false });
    if (error) fail(error, "Could not load subscribers.");
    return (data ?? []) as Subscriber[];
  }
  const store = await readLocalStore();
  return [...store.subscribers].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function deleteSubscriber(user: SessionUser, id: string): Promise<void> {
  assertAdmin(user);
  if (isSupabaseConfigured()) {
    const { error } = await db().from("subscribers").delete().eq("id", id);
    if (error) fail(error, "Could not remove the subscriber.");
    return;
  }
  const store = await readLocalStore();
  store.subscribers = store.subscribers.filter((item) => item.id !== id);
  await writeLocalStore(store);
}

// ---------------------------------------------------------------------------
// Team access (approved users and roles)
// ---------------------------------------------------------------------------
export async function listProfiles(user: SessionUser): Promise<Profile[]> {
  assertAdmin(user);
  if (isSupabaseConfigured()) {
    const { data, error } = await db()
      .from("profiles")
      .select("id,email,full_name,role,approved,created_at")
      .order("created_at", { ascending: false });
    if (error) fail(error, "Could not load team members.");
    return (data ?? []) as Profile[];
  }
  const store = await readLocalStore();
  return store.users
    .map(({ password_hash: _h, password_salt: _s, ...profile }) => {
      void _h;
      void _s;
      return profile;
    })
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function updateProfileAccess(
  admin: SessionUser,
  targetId: string,
  role: UserRole,
  approved: boolean,
): Promise<void> {
  assertAdmin(admin);
  if (!["admin", "writer"].includes(role)) throw new Error("Role must be admin or writer.");

  if (isSupabaseConfigured()) {
    const { data: profiles, error } = await db().from("profiles").select("id,email,role,approved");
    if (error) fail(error, "Could not update access.");
    const target = profiles?.find((item) => item.id === targetId);
    if (!target) throw new Error("User not found.");
    const removesAdmin = target.role === "admin" && target.approved && (!approved || role !== "admin");
    if (removesAdmin) {
      const otherAdmins = (profiles ?? []).filter(
        (item) => item.id !== targetId && item.role === "admin" && item.approved,
      );
      if (otherAdmins.length === 0) throw new Error("Keep at least one approved admin.");
    }
    const { error: updateError } = await db().from("profiles").update({ role, approved }).eq("id", targetId);
    if (updateError) fail(updateError, "Could not update access.");
    return;
  }

  const store = await readLocalStore();
  const target = store.users.find((item) => item.id === targetId);
  if (!target) throw new Error("User not found.");
  const removesAdmin = target.role === "admin" && target.approved && (!approved || role !== "admin");
  if (removesAdmin) {
    const otherAdmins = store.users.filter((item) => item.id !== targetId && item.role === "admin" && item.approved);
    if (otherAdmins.length === 0) throw new Error("Keep at least one approved admin.");
  }
  target.role = role;
  target.approved = approved;
  await writeLocalStore(store);
}
