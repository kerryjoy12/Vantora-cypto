import "server-only";
import { cache } from "react";
import { assertBackendReady, isSupabaseConfigured } from "@/lib/backend";
import { db } from "@/lib/data/core";
import { readLocalStore, writeLocalStore } from "@/lib/local/store";

export interface SiteSettings {
  ga_measurement_id: string | null;
}

async function getSiteSettingsImpl(): Promise<SiteSettings> {
  assertBackendReady();
  if (isSupabaseConfigured()) {
    const { data, error } = await db()
      .from("site_settings")
      .select("ga_measurement_id")
      .eq("id", "site")
      .maybeSingle();
    if (error) {
      console.error("[settings] Could not load site settings:", error.message);
      return { ga_measurement_id: null };
    }
    return { ga_measurement_id: (data?.ga_measurement_id as string | null) ?? null };
  }
  const store = await readLocalStore();
  return { ga_measurement_id: store.siteSettings?.ga_measurement_id ?? null };
}

export const getSiteSettings = cache(getSiteSettingsImpl);

export async function saveSiteSettings(ga_measurement_id: string | null): Promise<void> {
  assertBackendReady();
  const value = ga_measurement_id?.trim() || null;
  if (isSupabaseConfigured()) {
    const { error } = await db()
      .from("site_settings")
      .upsert({ id: "site", ga_measurement_id: value, updated_at: new Date().toISOString() });
    if (error) throw new Error(error.message ?? "Could not save settings.");
    return;
  }
  const store = await readLocalStore();
  if (!store.siteSettings) store.siteSettings = { ga_measurement_id: null };
  store.siteSettings.ga_measurement_id = value;
  await writeLocalStore(store);
}
