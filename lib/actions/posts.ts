"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AuthError, requireAdminUser, requireApprovedUser } from "@/lib/auth";
import { fromDateTimeLocalValue } from "@/lib/content";
import {
  createPost,
  deletePost,
  getAdminPost,
  setPostStatus,
  toggleFeatured,
  updatePost,
} from "@/lib/data/admin";
import type { PostInput, PostStatus } from "@/lib/types";
import { validatePostInput } from "@/lib/validation";

export interface SavePostState {
  ok: boolean;
  error?: string;
  message?: string;
  postId?: string;
  previewUrl?: string;
  nonce?: number;
}

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "");
}

function checked(formData: FormData, key: string): boolean {
  const value = formData.get(key);
  return value === "on" || value === "true" || value === "1";
}

function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof AuthError) return error.message;
  if (error instanceof Error) return error.message;
  return fallback;
}

export async function savePostAction(_prev: SavePostState, formData: FormData): Promise<SavePostState> {
  try {
    const user = await requireApprovedUser();
    const id = text(formData, "id").trim();
    const existing = id ? await getAdminPost(user, id) : null;
    if (id && !existing) return { ok: false, error: "Post not found, or you do not have access to it." };

    const intent = text(formData, "intent") || "save_draft";
    if (user.role !== "admin" && !["save_draft", "preview"].includes(intent)) {
      return { ok: false, error: "Writers can save drafts. An admin must publish or schedule them." };
    }

    let status: PostStatus;
    if (intent === "publish" || intent === "update") status = "published";
    else if (intent === "schedule") status = "scheduled";
    else if (intent === "preview") status = existing?.status === "published" ? "published" : "draft";
    else status = "draft";

    const raw: Record<string, unknown> = {
      title: text(formData, "title"),
      slug: text(formData, "slug"),
      summary: text(formData, "summary"),
      body_html: text(formData, "body_html"),
      video_url: text(formData, "video_url"),
      cover_image_url: text(formData, "cover_image_url"),
      cover_image_alt: text(formData, "cover_image_alt"),
      category_id: text(formData, "category_id"),
      author_id: text(formData, "author_id"),
      status,
      featured: user.role === "admin" ? checked(formData, "featured") : false,
      sponsored: user.role === "admin" ? checked(formData, "sponsored") : false,
      sponsor_name: user.role === "admin" ? text(formData, "sponsor_name") : "",
      scheduled_for: fromDateTimeLocalValue(text(formData, "scheduled_for_local")),
      seo_title: text(formData, "seo_title"),
      seo_description: text(formData, "seo_description"),
      coin_tags: formData.getAll("coin_tags").map(String),
    };

    const validated = validatePostInput(raw);
    if (!validated.ok) return { ok: false, error: validated.errors.join(" ") };
    const data: PostInput = validated.data;

    const saved = existing ? await updatePost(user, id, data) : await createPost(user, data);
    revalidatePath("/", "layout");

    const previewUrl = intent === "preview" ? `/admin/preview/${saved.id}` : undefined;
    const messages: Record<string, string> = {
      save_draft: "Draft saved.",
      publish: "Post published.",
      schedule: "Post scheduled.",
      update: "Changes saved.",
      preview: "Saved. Opening preview…",
    };

    return {
      ok: true,
      postId: saved.id,
      message: messages[intent] ?? "Saved.",
      previewUrl,
      nonce: Date.now(),
    };
  } catch (error) {
    return { ok: false, error: errorMessage(error, "Could not save the post.") };
  }
}

function safeAdminPath(value: FormDataEntryValue | null, fallback: string): string {
  const path = typeof value === "string" ? value : "";
  return path.startsWith("/admin") && !path.startsWith("//") ? path : fallback;
}

function withFlash(path: string, key: "saved" | "error", message: string): string {
  const joiner = path.includes("?") ? "&" : "?";
  return `${path}${joiner}${key}=${encodeURIComponent(message)}`;
}

export async function deletePostFormAction(formData: FormData): Promise<void> {
  try {
    const user = await requireApprovedUser();
    await deletePost(user, text(formData, "id"));
    revalidatePath("/", "layout");
    redirect(withFlash("/admin/posts", "saved", "Post deleted."));
  } catch (error) {
    if (error instanceof Error && error.message === "NEXT_REDIRECT") throw error;
    const digest = (error as { digest?: string } | null)?.digest;
    if (typeof digest === "string" && digest.startsWith("NEXT_REDIRECT")) throw error;
    redirect(withFlash(safeAdminPath(formData.get("return_to"), "/admin/posts"), "error", errorMessage(error, "Could not delete the post.")));
  }
}

export async function setPostStatusFormAction(formData: FormData): Promise<void> {
  const returnTo = safeAdminPath(formData.get("return_to"), "/admin/posts");
  try {
    const user = await requireAdminUser();
    const status = text(formData, "status") as PostStatus;
    if (!["draft", "published", "scheduled"].includes(status)) throw new Error("Unknown status.");
    const scheduled = fromDateTimeLocalValue(text(formData, "scheduled_for_local"));
    const post = await setPostStatus(user, text(formData, "id"), status, scheduled);
    revalidatePath("/", "layout");
    const label = post.status === "published" ? "Post published." : post.status === "scheduled" ? "Post scheduled." : "Post moved to drafts.";
    redirect(withFlash(returnTo, "saved", label));
  } catch (error) {
    const digest = (error as { digest?: string } | null)?.digest;
    if (typeof digest === "string" && digest.startsWith("NEXT_REDIRECT")) throw error;
    redirect(withFlash(returnTo, "error", errorMessage(error, "Could not change the post status.")));
  }
}

export async function toggleFeaturedFormAction(formData: FormData): Promise<void> {
  const returnTo = safeAdminPath(formData.get("return_to"), "/admin/posts");
  try {
    const user = await requireAdminUser();
    const featured = text(formData, "featured") === "true";
    await toggleFeatured(user, text(formData, "id"), featured);
    revalidatePath("/", "layout");
    redirect(withFlash(returnTo, "saved", featured ? "Post added to the homepage slider." : "Post removed from the homepage slider."));
  } catch (error) {
    const digest = (error as { digest?: string } | null)?.digest;
    if (typeof digest === "string" && digest.startsWith("NEXT_REDIRECT")) throw error;
    redirect(withFlash(returnTo, "error", errorMessage(error, "Could not update the slider setting.")));
  }
}
