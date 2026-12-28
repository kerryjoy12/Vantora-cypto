"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdminUser } from "@/lib/auth";
import { saveSiteSettings } from "@/lib/data/settings";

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
  if (error instanceof Error) return error.message;
  return fallback;
}

export async function saveSettingsAction(formData: FormData): Promise<void> {
  try {
    await requireAdminUser();
    const raw = text(formData, "ga_measurement_id").trim();
    const value = raw === "" ? null : raw;
    if (value && !/^G-[A-Z0-9]+$/i.test(value)) {
      throw new Error("Enter a valid Google Analytics measurement ID (G-XXXXXXXXXX).");
    }
    await saveSiteSettings(value);
    revalidatePath("/", "layout");
    redirect(flashPath("/admin/settings", "saved", value ? "Google Analytics tag saved." : "Google Analytics tag removed."));
  } catch (error) {
    if (isRedirect(error)) throw error;
    redirect(flashPath("/admin/settings", "error", message(error, "Could not save settings.")));
  }
}
