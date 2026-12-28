"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AuthError, requireAdminUser } from "@/lib/auth";
import { fromDateTimeLocalValue } from "@/lib/content";
import {
  createAuthor,
  createCategory,
  createVideo,
  deleteAuthor,
  deleteCategory,
  deleteSubscriber,
  deleteVideo,
  updateAuthor,
  updateCategory,
  updateProfileAccess,
  updateVideo,
} from "@/lib/data/admin";
import type { UserRole } from "@/lib/types";
import {
  validateAuthorInput,
  validateCategoryInput,
  validateVideoInput,
} from "@/lib/validation";

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "");
}

function flashPath(path: string, key: "saved" | "error", message: string): string {
  return `${path}${path.includes("?") ? "&" : "?"}${key}=${encodeURIComponent(message)}`;
}

function isRedirect(error: unknown): boolean {
  const digest = (error as { digest?: string } | null)?.digest;
  return typeof digest === "string" && digest.startsWith("NEXT_REDIRECT");
}

function message(error: unknown, fallback: string): string {
  if (error instanceof AuthError || error instanceof Error) return error.message;
  return fallback;
}

export async function saveCategoryAction(formData: FormData): Promise<void> {
  const id = text(formData, "id");
  try {
    const user = await requireAdminUser();
    const result = validateCategoryInput({
      name: formData.get("name"),
      slug: formData.get("slug"),
      description: formData.get("description"),
    });
    if (!result.ok) throw new Error(result.errors.join(" "));
    if (id) await updateCategory(user, id, result.data);
    else await createCategory(user, result.data);
    revalidatePath("/", "layout");
    redirect(flashPath("/admin/categories", "saved", id ? "Category updated." : "Category created."));
  } catch (error) {
    if (isRedirect(error)) throw error;
    redirect(flashPath("/admin/categories", "error", message(error, "Could not save the category.")));
  }
}

export async function deleteCategoryAction(formData: FormData): Promise<void> {
  try {
    const user = await requireAdminUser();
    await deleteCategory(user, text(formData, "id"));
    revalidatePath("/", "layout");
    redirect(flashPath("/admin/categories", "saved", "Category deleted."));
  } catch (error) {
    if (isRedirect(error)) throw error;
    redirect(flashPath("/admin/categories", "error", message(error, "Could not delete the category.")));
  }
}

export async function saveAuthorAction(formData: FormData): Promise<void> {
  const id = text(formData, "id");
  try {
    const user = await requireAdminUser();
    const result = validateAuthorInput({
      name: formData.get("name"),
      slug: formData.get("slug"),
      role_title: formData.get("role_title"),
      bio: formData.get("bio"),
      avatar_url: formData.get("avatar_url"),
      user_id: formData.get("user_id"),
    });
    if (!result.ok) throw new Error(result.errors.join(" "));
    if (id) await updateAuthor(user, id, result.data);
    else await createAuthor(user, result.data);
    revalidatePath("/", "layout");
    redirect(flashPath("/admin/authors", "saved", id ? "Author updated." : "Author created."));
  } catch (error) {
    if (isRedirect(error)) throw error;
    redirect(flashPath("/admin/authors", "error", message(error, "Could not save the author.")));
  }
}

export async function deleteAuthorAction(formData: FormData): Promise<void> {
  try {
    const user = await requireAdminUser();
    await deleteAuthor(user, text(formData, "id"));
    revalidatePath("/", "layout");
    redirect(flashPath("/admin/authors", "saved", "Author deleted."));
  } catch (error) {
    if (isRedirect(error)) throw error;
    redirect(flashPath("/admin/authors", "error", message(error, "Could not delete the author.")));
  }
}

export async function saveVideoAction(formData: FormData): Promise<void> {
  const id = text(formData, "id");
  try {
    const user = await requireAdminUser();
    const publishedLocal = text(formData, "published_at_local");
    const result = validateVideoInput({
      title: formData.get("title"),
      youtube_id: formData.get("youtube_id"),
      channel: formData.get("channel"),
      description: formData.get("description"),
      duration_label: formData.get("duration_label"),
      featured: formData.get("featured") === "on",
      published_at: publishedLocal ? fromDateTimeLocalValue(publishedLocal) : new Date().toISOString(),
    });
    if (!result.ok) throw new Error(result.errors.join(" "));
    if (id) await updateVideo(user, id, result.data);
    else await createVideo(user, result.data);
    revalidatePath("/", "layout");
    redirect(flashPath("/admin/videos", "saved", id ? "Video updated." : "Video added."));
  } catch (error) {
    if (isRedirect(error)) throw error;
    redirect(flashPath("/admin/videos", "error", message(error, "Could not save the video.")));
  }
}

export async function deleteVideoAction(formData: FormData): Promise<void> {
  try {
    const user = await requireAdminUser();
    await deleteVideo(user, text(formData, "id"));
    revalidatePath("/", "layout");
    redirect(flashPath("/admin/videos", "saved", "Video removed."));
  } catch (error) {
    if (isRedirect(error)) throw error;
    redirect(flashPath("/admin/videos", "error", message(error, "Could not remove the video.")));
  }
}

export async function deleteSubscriberAction(formData: FormData): Promise<void> {
  try {
    const user = await requireAdminUser();
    await deleteSubscriber(user, text(formData, "id"));
    revalidatePath("/admin/subscribers");
    redirect(flashPath("/admin/subscribers", "saved", "Subscriber removed."));
  } catch (error) {
    if (isRedirect(error)) throw error;
    redirect(flashPath("/admin/subscribers", "error", message(error, "Could not remove the subscriber.")));
  }
}

export async function updateUserAccessAction(formData: FormData): Promise<void> {
  try {
    const admin = await requireAdminUser();
    const rawRole = text(formData, "role");
    const role: UserRole = rawRole === "admin" ? "admin" : "writer";
    const approvedRaw = text(formData, "approved");
    const approved = approvedRaw === "true" || approvedRaw === "on";
    await updateProfileAccess(admin, text(formData, "id"), role, approved);
    revalidatePath("/", "layout");
    redirect(flashPath("/admin/users", "saved", "Access updated."));
  } catch (error) {
    if (isRedirect(error)) throw error;
    redirect(flashPath("/admin/users", "error", message(error, "Could not update access.")));
  }
}
