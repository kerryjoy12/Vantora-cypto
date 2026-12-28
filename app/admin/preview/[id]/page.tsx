import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ArticleView } from "@/components/site/ArticleView";
import { getApprovedUser } from "@/lib/auth";
import { getAdminPost } from "@/lib/data/admin";

export const metadata: Metadata = {
  title: "Post preview",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getApprovedUser();
  if (!user) redirect("/admin/login");

  const { id } = await params;
  const post = await getAdminPost(user, id);
  if (!post) notFound();

  return (
    <div className="site">
      <div className="preview-bar">
        <div className="container preview-bar-inner">
          <span>
            <strong>Preview</strong>
            {post.status === "published"
              ? "Published post. This is how readers see it."
              : "Draft preview. Readers cannot see this post yet."}
          </span>
          <Link href={`/admin/posts/${post.id}`} className="btn btn-ghost btn-sm">
            <ArrowLeft size={13} aria-hidden="true" /> Back to editor
          </Link>
        </div>
      </div>
      <main id="main">
        <ArticleView post={post} preview />
      </main>
    </div>
  );
}
