import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { assertBackendReady, isSupabaseConfigured } from "@/lib/backend";
import { db } from "@/lib/data/core";
import { readLocalStore, verifyLocalSessionToken, LOCAL_SESSION_COOKIE } from "@/lib/local/store";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export type BackendKind = "supabase" | "local";
export type SessionUser = Profile & { backend: BackendKind };

export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthError";
  }
}

const PROFILE_COLUMNS = "id,email,full_name,role,approved,created_at";

async function getProfile(userId: string): Promise<Profile | null> {
  const { data } = await db().from("profiles").select(PROFILE_COLUMNS).eq("id", userId).maybeSingle();
  return (data as Profile | null) ?? null;
}

/**
 * Returns the signed-in user and approval state, or null.
 * Never trusts a role stored in a cookie or in user metadata.
 */
async function getSessionUserImpl(): Promise<SessionUser | null> {
  assertBackendReady();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    let profile = await getProfile(user.id);
    if (!profile) {
      // The database trigger normally creates this row. Recover if a user was
      // added before the migration was applied. New rows are always unapproved.
      const email = (user.email ?? "").toLowerCase();
      const fullName = String((user.user_metadata?.full_name as string | undefined) ?? "").slice(0, 120);
      await db()
        .from("profiles")
        .insert({ id: user.id, email, full_name: fullName, role: "writer", approved: false })
        .select(PROFILE_COLUMNS)
        .maybeSingle();
      profile = await getProfile(user.id);
    }
    if (!profile) return null;
    return { ...profile, backend: "supabase" };
  }

  // Development local backend.
  const cookieStore = await cookies();
  const userId = await verifyLocalSessionToken(cookieStore.get(LOCAL_SESSION_COOKIE)?.value);
  if (!userId) return null;
  const store = await readLocalStore();
  const local = store.users.find((item) => item.id === userId);
  if (!local) return null;
  const { password_hash: _hash, password_salt: _salt, ...profile } = local;
  void _hash;
  void _salt;
  return { ...profile, backend: "local" };
}

/** Cache per request so the layout and page do not check the session twice. */
export const getSessionUser = cache(getSessionUserImpl);

export async function getApprovedUser(): Promise<SessionUser | null> {
  const user = await getSessionUser();
  if (!user || !user.approved) return null;
  return user;
}

export async function requireApprovedUser(): Promise<SessionUser> {
  const user = await getApprovedUser();
  if (!user) {
    throw new AuthError("Your session has ended or your account is not approved. Sign in again.");
  }
  return user;
}

export async function requireAdminUser(): Promise<SessionUser> {
  const user = await requireApprovedUser();
  if (user.role !== "admin") {
    throw new AuthError("Only an admin can do that.");
  }
  return user;
}
