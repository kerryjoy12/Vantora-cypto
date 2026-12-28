import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FolderPlus } from "lucide-react";
import { PostEditor } from "@/components/admin/PostEditor";
import { getApprovedUser } from "@/lib/auth";
import { getAuthors, getCategories } from "@/lib/data/public";

export const metadata: Metadata = { title: "New post" };
export const dynamic = "force-dynamic";

export default async function NewPostPage() {
  const user = await getApprovedUser();
  if (!user) redirect("/admin/login");

  const [categories, allAuthors] = await Promise.all([getCategories(), getAuthors()]);
  const authors = user.role === "admin" ? allAuthors : allAuthors.filter((author) => author.user_id === user.id);

  if (categories.length === 0) {
    return (
      <>
        <div className="page-head">
          <div>
            <h1>New post</h1>
            <p>You need at least one category before you can write a post.</p>
          </div>
        </div>
        <div className="empty-state">
          <FolderPlus size={28} aria-hidden="true" style={{ margin: "0 auto 10px", color: "var(--accent-bright)" }} />
          <h3>No categories yet</h3>
          <p>
            {user.role === "admin" ? (
              <Link href="/admin/categories" className="text-link">
                Create your first category
              </Link>
            ) : (
              "Ask an admin to create categories before you start writing."
            )}
          </p>
        </div>
      </>
    );
  }

  return (
    <>
      {user.role === "writer" && authors.length === 0 ? (
        <div className="alert alert-error" style={{ marginBottom: 16 }} role="alert">
          Your login is not linked to an author yet. Ask an admin to link you on the Authors page before you save a draft.
        </div>
      ) : null}
      <PostEditor post={null} role={user.role} categories={categories} authors={authors} linkedAuthorId={authors[0]?.id ?? null} />
    </>
  );
}
