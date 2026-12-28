import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: { default: "Newsroom", template: "%s | VANTORA Admin" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/admin/login");
  if (!user.approved) redirect("/admin/pending");

  return (
    <div className="admin-body">
      <a href="#admin-content" className="skip-link">
        Skip to content
      </a>
      <div className="admin-shell">
        <AdminSidebar user={{ fullName: user.full_name, email: user.email, role: user.role }} />
        <div className="admin-main">
          <AdminTopbar role={user.role} />
          <main id="admin-content" className="admin-content">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
