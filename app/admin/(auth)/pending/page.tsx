import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Clock3, LogOut } from "lucide-react";
import { Brand } from "@/components/Logo";
import { logoutAction } from "@/lib/actions/auth";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Access pending" };
export const dynamic = "force-dynamic";

export default async function PendingPage() {
  const user = await getSessionUser();
  if (!user) redirect("/admin/login");
  if (user.approved) redirect("/admin");

  return (
    <main className="auth-page">
      <div className="auth-card">
        <Brand href="/" />
        <div className="auth-pending-icon">
          <Clock3 size={24} aria-hidden="true" />
        </div>
        <h1>Your account is waiting for approval</h1>
        <p>
          You are signed in as <strong style={{ color: "#fff" }}>{user.email}</strong>. A VANTORA admin must approve your
          account before you can open the dashboard. Ask an admin to approve you on the Team page.
        </p>
        <div className="alert alert-info" style={{ marginBottom: 18 }}>
          If you just confirmed your email, sign out and sign in again after an admin approves you.
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link href="/admin/pending" className="btn btn-ghost">
            Check again
          </Link>
          <form action={logoutAction}>
            <button type="submit" className="btn btn-primary">
              <LogOut size={15} aria-hidden="true" /> Sign out
            </button>
          </form>
        </div>
        <Link href="/" className="auth-back">
          Back to VANTORA
        </Link>
      </div>
    </main>
  );
}
