"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Clapperboard,
  Database,
  ExternalLink,
  FileText,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Mail,
  PenLine,
  Settings as SettingsIcon,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { UserRole } from "@/lib/types";
import { logoutAction } from "@/lib/actions/auth";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  adminOnly?: boolean;
  match?: (path: string) => boolean;
}

const ITEMS: NavItem[] = [
  { label: "Overview", href: "/admin", icon: <LayoutDashboard size={16} />, match: (path) => path === "/admin" },
  { label: "Posts", href: "/admin/posts", icon: <FileText size={16} />, match: (path) => path === "/admin/posts" || (path.startsWith("/admin/posts/") && path !== "/admin/posts/new") },
  { label: "New post", href: "/admin/posts/new", icon: <PenLine size={16} />, match: (path) => path === "/admin/posts/new" },
  { label: "Categories", href: "/admin/categories", icon: <FolderOpen size={16} />, adminOnly: true },
  { label: "Authors", href: "/admin/authors", icon: <Users size={16} />, adminOnly: true },
  { label: "Videos", href: "/admin/videos", icon: <Clapperboard size={16} />, adminOnly: true },
  { label: "Subscribers", href: "/admin/subscribers", icon: <Mail size={16} />, adminOnly: true },
  { label: "Team & access", href: "/admin/users", icon: <ShieldCheck size={16} />, adminOnly: true },
  { label: "Settings", href: "/admin/settings", icon: <SettingsIcon size={16} />, adminOnly: true },
  { label: "Migration", href: "/admin/migration", icon: <Database size={16} />, adminOnly: true, match: (path) => path.startsWith("/admin/migration") },
  { label: "Blogger sources", href: "/admin/blogger", icon: <Database size={16} />, adminOnly: true, match: (path) => path.startsWith("/admin/blogger") },
];

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "V";
}

export function AdminSidebar({
  user,
}: {
  user: { fullName: string; email: string; role: UserRole };
}) {
  const pathname = usePathname() || "/admin";
  const items = ITEMS.filter((item) => !item.adminOnly || user.role === "admin");

  return (
    <aside className="admin-sidebar" aria-label="Admin navigation">
      <Link href="/admin" className="brand" aria-label="VANTORA admin home">
        <Image src="/images/vantora-mark.png" className="brand-mark" width={28} height={28} alt="" aria-hidden="true" />
        <span className="brand-word">
          VANTOR<span>A</span>
        </span>
      </Link>

      <div>
        <div className="admin-nav-label">{user.role === "admin" ? "Newsroom" : "Writer desk"}</div>
        <nav className="admin-nav" aria-label="Admin sections">
          {items.map((item) => {
            const active = item.match ? item.match(pathname) : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link key={item.href} href={item.href} className={active ? "active" : undefined} aria-current={active ? "page" : undefined}>
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {user.role === "writer" ? (
        <div className="editor-note">
          <strong>Writer access.</strong> You can create, edit and preview your own drafts. An admin publishes and
          schedules posts.
        </div>
      ) : null}

      <div className="admin-sidebar-foot">
        <a href="/" target="_blank" rel="noopener noreferrer" className="quick-link">
          <ExternalLink size={15} aria-hidden="true" /> View public site
        </a>
        <div className="admin-user">
          <span className="admin-avatar" aria-hidden="true">
            {initials(user.fullName || user.email)}
          </span>
          <div className="admin-user-info">
            <strong>{user.fullName || "Team member"}</strong>
            <span>
              {user.email} · {user.role}
            </span>
          </div>
        </div>
        <form action={logoutAction}>
          <button type="submit" className="btn btn-ghost btn-sm" style={{ width: "100%" }}>
            <LogOut size={14} aria-hidden="true" /> Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
