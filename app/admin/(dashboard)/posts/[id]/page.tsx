import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Flash, firstParam } from "@/components/admin/Flash";
import { PostEditor } from "@/components/admin/PostEditor";
import { getApprovedUser } from "@/lib/auth";
import { getAdminPost } from "@/lib/data/admin";
import { getAuthors, getCategories } from "@/lib/data/public";

export const metadata: Metadata = { title: "Edit post" };
export const dynamic = "force-dynamic";

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getApprovedUser();
  if (!user) redirect("/admin/login");
  const { id } = await params;
  const query = await searchParams;
  const post = await getAdminPost(user, id);
  if (!post) notFound();

  const [categories, allAuthors] = await Promise.all([getCategories(), getAuthors()]);
  const authors = user.role === "admin" ? allAuthors : allAuthors.filter((author) => author.user_id === user.id);

  return (
    <>
      <Flash saved={firstParam(query.saved)} error={firstParam(query.error)} />
      <PostEditor
        key={post.id}
        post={post}
        role={user.role}
        categories={categories}
        authors={authors}
        linkedAuthorId={authors[0]?.id ?? post.author_id}
      />
    </>
  );
}
