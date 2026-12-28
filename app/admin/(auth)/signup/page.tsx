import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Brand } from "@/components/Logo";
import { SignupForm } from "@/components/admin/SignupForm";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Request writer access" };
export const dynamic = "force-dynamic";

export default async function SignupPage() {
  const user = await getSessionUser();
  if (user) redirect(user.approved ? "/admin" : "/admin/pending");

  return (
    <main className="auth-page">
      <div className="auth-card">
        <Brand href="/" />
        <h1>Request writer access</h1>
        <p>
          Create an account to request access. New accounts start as unapproved writers. An admin must approve you before
          you can enter the dashboard.
        </p>
        <SignupForm />
        <div className="auth-links">
          <span>
            Already approved? <Link href="/admin/login">Sign in</Link>
          </span>
          <Link href="/">Back to the site</Link>
        </div>
        <Link href="/admin/login" className="auth-back">
          <ArrowLeft size={13} aria-hidden="true" /> Back to sign in
        </Link>
      </div>
    </main>
  );
}
