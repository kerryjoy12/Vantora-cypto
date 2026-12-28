import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Brand } from "@/components/Logo";
import { LoginForm } from "@/components/admin/LoginForm";
import { getSessionUser } from "@/lib/auth";
import { isLocalBackend } from "@/lib/backend";
import { LOCAL_ADMIN, LOCAL_WRITER } from "@/lib/local/store";

export const metadata: Metadata = { title: "Admin sign in" };
export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getSessionUser();
  if (user) redirect(user.approved ? "/admin" : "/admin/pending");

  const params = await searchParams;
  const next = typeof params.next === "string" && params.next.startsWith("/admin") && !params.next.startsWith("//") ? params.next : "/admin";
  const showDemo = isLocalBackend();

  return (
    <main className="auth-page">
      <div className="auth-card">
        <Brand href="/" />
        <h1>Newsroom sign in</h1>
        <p>This area is for approved VANTORA editors and writers. Use the email and password for your account.</p>
        <LoginForm next={next} />
        <div className="auth-links">
          <span>
            New writer? <Link href="/admin/signup">Request access</Link>
          </span>
          <Link href="/">Back to the site</Link>
        </div>
        {showDemo ? (
          <div className="demo-box">
            <strong>Local preview accounts only</strong>
            Admin: <code>{LOCAL_ADMIN.email}</code> / <code>{LOCAL_ADMIN.password}</code>
            <br />
            Writer: <code>{LOCAL_WRITER.email}</code> / <code>{LOCAL_WRITER.password}</code>
            <br />
            These accounts exist only in local development. Supabase uses real accounts.
          </div>
        ) : null}
        <Link href="/" className="auth-back">
          <ArrowLeft size={13} aria-hidden="true" /> Return to VANTORA
        </Link>
      </div>
    </main>
  );
}
