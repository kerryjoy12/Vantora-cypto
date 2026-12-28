import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/backend";

/**
 * Server-only Supabase client with the service role key.
 * It bypasses RLS, so every caller must check the user and role first.
 */
export function createAdminClient(): SupabaseClient {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured.");
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!.trim();

  const globalRef = globalThis as typeof globalThis & {
    __vantoraAdminClient?: SupabaseClient;
  };
  if (!globalRef.__vantoraAdminClient) {
    globalRef.__vantoraAdminClient = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  }
  return globalRef.__vantoraAdminClient;
}
