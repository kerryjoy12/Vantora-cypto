"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AuthError, requireAdminUser } from "@/lib/auth";
import {
  createBloggerSource,
  updateBloggerSource,
  deleteBloggerSource,
  getBloggerSource,
} from "@/lib/data/blogger";
import { syncSource, syncAllSources, testSource } from "@/lib/blogger/sync";

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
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

export async function saveBloggerSourceAction(formData: FormData): Promise<void> {
  const id = text(formData, "id");
  try {
    await requireAdminUser();
    const name = text(formData, "name");
    const siteUrl = text(formData, "site_url");
    const feedUrl = text(formData, "feed_url");
    const enabled = formData.get("enabled") === "on" || formData.get("enabled") === "true";
    if (!name) throw new Error("Name is required.");
    if (!feedUrl) throw new Error("Feed URL is required.");
    if (id) {
      await updateBloggerSource(id, { name, site_url: siteUrl, feed_url: feedUrl, enabled });
    } else {
      await createBloggerSource({ name, site_url: siteUrl, feed_url: feedUrl, enabled });
    }
    revalidatePath("/admin/blogger");
    redirect(flashPath("/admin/blogger", "saved", id ? "Source updated." : "Source added."));
  } catch (error) {
    if (isRedirect(error)) throw error;
    redirect(flashPath("/admin/blogger", "error", message(error, "Could not save source.")));
  }
}

export async function deleteBloggerSourceAction(formData: FormData): Promise<void> {
  try {
    await requireAdminUser();
    await deleteBloggerSource(text(formData, "id"));
    revalidatePath("/admin/blogger");
    redirect(flashPath("/admin/blogger", "saved", "Source deleted."));
  } catch (error) {
    if (isRedirect(error)) throw error;
    redirect(flashPath("/admin/blogger", "error", message(error, "Could not delete source.")));
  }
}

export async function testBloggerSourceAction(formData: FormData): Promise<void> {
  try {
    await requireAdminUser();
    const id = text(formData, "id");
    const res = await testSource(id);
    revalidatePath("/admin/blogger");
    if (res.ok) redirect(flashPath("/admin/blogger", "saved", `Connection OK. ${res.count} posts detected.`));
    redirect(flashPath("/admin/blogger", "error", res.error ?? "Connection failed."));
  } catch (error) {
    if (isRedirect(error)) throw error;
    redirect(flashPath("/admin/blogger", "error", message(error, "Could not test source.")));
  }
}

export async function syncBloggerSourceAction(formData: FormData): Promise<void> {
  try {
    await requireAdminUser();
    const id = text(formData, "id");
    const res = await syncSource(id);
    revalidatePath("/admin/blogger");
    const msg = `Synced: ${res.detected} detected, ${res.imported} imported, ${res.duplicates} duplicates, ${res.failed} failed.`;
    if (res.error) redirect(flashPath("/admin/blogger", "error", `${msg} Error: ${res.error}`));
    redirect(flashPath("/admin/blogger", "saved", msg));
  } catch (error) {
    if (isRedirect(error)) throw error;
    redirect(flashPath("/admin/blogger", "error", message(error, "Sync failed.")));
  }
}

export async function syncAllBloggerSourcesAction(): Promise<void> {
  try {
    await requireAdminUser();
    const results = await syncAllSources();
    revalidatePath("/admin/blogger");
    const totals = results.reduce(
      (acc, r) => ({ detected: acc.detected + r.detected, imported: acc.imported + r.imported, duplicates: acc.duplicates + r.duplicates, failed: acc.failed + r.failed }),
      { detected: 0, imported: 0, duplicates: 0, failed: 0 },
    );
    const msg = `All sources: ${totals.detected} detected, ${totals.imported} imported, ${totals.duplicates} duplicates, ${totals.failed} failed.`;
    redirect(flashPath("/admin/blogger", "saved", msg));
  } catch (error) {
    if (isRedirect(error)) throw error;
    redirect(flashPath("/admin/blogger", "error", message(error, "Sync all failed.")));
  }
}

export async function toggleBloggerSourceAction(formData: FormData): Promise<void> {
  try {
    await requireAdminUser();
    const id = text(formData, "id");
    const source = await getBloggerSource(id);
    if (!source) throw new Error("Source not found.");
    await updateBloggerSource(id, { enabled: !source.enabled, status: source.enabled ? "disabled" : "untested" });
    revalidatePath("/admin/blogger");
    redirect(flashPath("/admin/blogger", "saved", source.enabled ? "Source paused." : "Source resumed."));
  } catch (error) {
    if (isRedirect(error)) throw error;
    redirect(flashPath("/admin/blogger", "error", message(error, "Could not toggle source.")));
  }
}
