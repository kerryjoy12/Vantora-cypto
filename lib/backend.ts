/**
 * Backend selection.
 *
 * Production: Supabase is required. If it is missing, public and admin pages
 * show a clear setup error instead of falling back to local data.
 * Development: when Supabase keys are absent, a local file store is used so
 * the site and admin can be tested on one machine. It is never used in
 * production builds unless VANTORA_LOCAL_MODE=1 is set on purpose for a
 * local production preview (for example in .env.local).
 */
export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(
    url &&
      /^https?:\/\//.test(url) &&
      !url.includes("your-project") &&
      anon &&
      !anon.startsWith("your-") &&
      service &&
      !service.startsWith("your-"),
  );
}

export function isLocalBackend(): boolean {
  if (isSupabaseConfigured()) return false;
  return process.env.NODE_ENV === "development" || process.env.VANTORA_LOCAL_MODE === "1";
}

export function assertBackendReady(): void {
  if (isSupabaseConfigured() || isLocalBackend()) return;
  throw new Error(
    "VANTORA is not configured. Add NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY to the environment.",
  );
}

export function storageBucket(): string {
  return process.env.SUPABASE_STORAGE_BUCKET?.trim() || "media";
}
