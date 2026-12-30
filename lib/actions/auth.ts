"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { assertBackendReady, isSupabaseConfigured } from "@/lib/backend";
import { db } from "@/lib/data/core";
import { isSupabaseConfigured as sbConfigured } from "@/lib/backend";
import {
  createLocalSessionToken,
  hashLocalPassword,
  LOCAL_SESSION_COOKIE,
  newId,
  readLocalStore,
  verifyLocalPassword,
  writeLocalStore,
} from "@/lib/local/store";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isValidEmail } from "@/lib/content";

export interface AuthFormState {
  error?: string;
  message?: string;
}

function safeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : "";
  if (next.startsWith("/admin") && !next.startsWith("//") && !next.startsWith("/admin/login") && !next.startsWith("/admin/signup")) {
    return next;
  }
  return "/admin";
}

async function setLocalCookie(userId: string) {
  const cookieStore = await cookies();
  const token = await createLocalSessionToken(userId);
  cookieStore.set(LOCAL_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    path: "/",
    maxAge: 60 * 60 * 8,
  });
}

export async function loginAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  assertBackendReady();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));

  if (!isValidEmail(email) || !password) {
    return { error: "Enter your email and password." };
  }

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      return { error: "Email or password is incorrect." };
    }

    const { data: profile } = await db()
      .from("profiles")
      .select("id,approved,role")
      .eq("id", data.user.id)
      .maybeSingle();

    if (!profile) {
      await db()
        .from("profiles")
        .insert({
          id: data.user.id,
          email,
          full_name: String((data.user.user_metadata?.full_name as string | undefined) ?? ""),
          role: "writer",
          approved: false,
        })
        .select("id")
        .maybeSingle();
      redirect("/admin/pending");
    }
    if (!profile!.approved) {
      redirect("/admin/pending");
    }
    redirect(next);
  }

  const store = await readLocalStore();
  const user = store.users.find((item) => item.email === email);
  if (!user || !(await verifyLocalPassword(user, password))) {
    return { error: "Email or password is incorrect." };
  }
  await setLocalCookie(user.id);
  redirect(user.approved ? next : "/admin/pending");
}

export async function signupAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  assertBackendReady();
  const fullName = String(formData.get("full_name") ?? "").trim().slice(0, 120);
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm_password") ?? "");

  if (fullName.length < 2) return { error: "Enter your full name." };
  if (!isValidEmail(email)) return { error: "Enter a valid email address." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (password !== confirm) return { error: "Passwords do not match." };

  if (sbConfigured()) {
    const supabase = await createSupabaseServerClient();
    const origin = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${origin}/admin/pending`,
      },
    });
    if (error) {
      return { error: error.message.includes("already") ? "An account with this email already exists." : "Could not create the account. Try again." };
    }
    if (data.session) redirect("/admin/pending");
    return {
      message: "Check your email to confirm your account. Then sign in. An admin must approve you before you can enter the dashboard.",
    };
  }

  const store = await readLocalStore();
  if (store.users.some((item) => item.email === email)) {
    return { error: "An account with this email already exists." };
  }
  const { hash, salt } = await hashLocalPassword(password);
  const id = newId();
  store.users.push({
    id,
    email,
    full_name: fullName,
    role: "writer",
    approved: false,
    created_at: new Date().toISOString(),
    password_hash: hash,
    password_salt: salt,
  });
  await writeLocalStore(store);
  await setLocalCookie(id);
  redirect("/admin/pending");
}

export async function logoutAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  } else {
    const cookieStore = await cookies();
    cookieStore.delete(LOCAL_SESSION_COOKIE);
  }
  redirect("/admin/login");
}
