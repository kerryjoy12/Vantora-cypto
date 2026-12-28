"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, LogOut, Plus } from "lucide-react";
import { logoutAction } from "@/lib/actions/auth";
import type { UserRole } from "@/lib/types";

function sectionLabel(path: string): string {
  if (path === "/admin") return "Overview";
  if (path === "/admin/posts") return "Posts";
  if (path === "/admin/posts/new") return "New post";
  if (path.startsWith("/admin/posts/")) return "Edit post";
  if (path.startsWith("/admin/categories")) return "Categories";
  if (path.startsWith("/admin/authors")) return "Authors";
  if (path.startsWith("/admin/videos")) return "Videos";
  if (path.startsWith("/admin/subscribers")) return "Subscribers";
  if (path.startsWith("/admin/users")) return "Team & access";
  return "Newsroom";
}

export function AdminTopbar({ role }: { role: UserRole }) {
  const pathname = usePathname() || "/admin";

  return (
    <header className="admin-topbar">
      <div className="admin-topbar-left">
        <span>Newsroom</span>
        <span aria-hidden="true">/</span>
        <strong>{sectionLabel(pathname)}</strong>
      </div>
      <div className="admin-topbar-right">
        <Link href="/admin/posts/new" className="btn btn-primary btn-sm">
          <Plus size={14} aria-hidden="true" /> <span>New post</span>
        </Link>
        <a href="/" target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm" aria-label="Open public site in a new tab">
          <ExternalLink size={14} aria-hidden="true" /> <span>View site</span>
        </a>
        {role ? (
          <form action={logoutAction} className="admin-mobile-signout">
            <button type="submit" className="icon-btn" aria-label="Sign out" title="Sign out">
              <LogOut size={16} aria-hidden="true" />
            </button>
          </form>
        ) : null}
      </div>
    </header>
  );
}
