import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Eye, ExternalLink, Pencil, PenLine, Send, Star, StarOff, Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Flash, firstParam } from "@/components/admin/Flash";
import { deletePostFormAction, setPostStatusFormAction, toggleFeaturedFormAction } from "@/lib/actions/posts";
import { getApprovedUser } from "@/lib/auth";
import { formatDate, formatDateTime } from "@/lib/content";
import { listAdminPosts } from "@/lib/data/admin";
import type { Post, PostStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Posts" };
export const dynamic = "force-dynamic";

const FILTERS: { key: "all" | PostStatus; label: string }[] = [
  { key: "all", label: "All posts" },
  { key: "published", label: "Published" },
  { key: "scheduled", label: "Scheduled" },
  { key: "draft", label: "Drafts" },
];

export default async function AdminPostsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getApprovedUser();
  if (!user) redirect("/admin/login");
  const params = await searchParams;
  const saved = firstParam(params.saved);
  const error = firstParam(params.error);

  const allPosts = await listAdminPosts(user);
  const rawFilter = firstParam(params.status);
  const filter = FILTERS.some((item) => item.key === rawFilter) ? (rawFilter as "all" | PostStatus) : "all";

  const counts: Record<"all" | PostStatus, number> = {
    all: allPosts.length,
    published: allPosts.filter((post) => post.status === "published").length,
    scheduled: allPosts.filter((post) => post.status === "scheduled").length,
    draft: allPosts.filter((post) => post.status === "draft").length,
  };

  const posts = user.role === "admin" && filter !== "all" ? allPosts.filter((post) => post.status === filter) : allPosts;
  const currentPath = `/admin/posts${user.role === "admin" && filter !== "all" ? `?status=${filter}` : ""}`;

  function dateFor(post: Post): string {
    if (post.status === "published") return formatDate(post.published_at);
    if (post.status === "scheduled") return formatDateTime(post.scheduled_for);
    return `Updated ${formatDate(post.updated_at)}`;
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{user.role === "admin" ? "Posts" : "My drafts"}</h1>
          <p>
            {user.role === "admin"
              ? "Drafts, scheduled posts and published stories. Publish a draft here, or open it to edit, preview or reschedule."
              : "These are your own drafts. Open one to keep writing, or preview how it will look."}
          </p>
        </div>
        <div className="page-head-actions">
          <Link href="/admin/posts/new" className="btn btn-primary">
            <PenLine size={15} aria-hidden="true" /> New post
          </Link>
        </div>
      </div>

      <Flash saved={saved} error={error} />

      {user.role === "admin" ? (
        <div className="toolbar-row">
          <nav className="filter-tabs" aria-label="Filter posts by status">
            {FILTERS.map((item) => (
              <Link
                key={item.key}
                href={item.key === "all" ? "/admin/posts" : `/admin/posts?status=${item.key}`}
                className={filter === item.key ? "active" : undefined}
              >
                {item.label} <span>{counts[item.key]}</span>
              </Link>
            ))}
          </nav>
          <span style={{ color: "var(--muted-2)", fontSize: 12 }}>
            {posts.length} {posts.length === 1 ? "post" : "posts"}
          </span>
        </div>
      ) : null}

      <section className="admin-card">
        <div className="admin-card-body flush">
          {posts.length === 0 ? (
            <div className="admin-card-body">
              <div className="empty-state">
                <h3>No posts in this view</h3>
                <p>{user.role === "admin" ? "Create a new post or choose another status filter." : "Start a new draft. It will appear here for you."}</p>
                <div style={{ marginTop: 16 }}>
                  <Link href="/admin/posts/new" className="btn btn-primary btn-sm">
                    <PenLine size={14} aria-hidden="true" /> Write a post
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Story</th>
                    <th>Status</th>
                    <th>Date</th>
                    {user.role === "admin" ? <th>Homepage slider</th> : null}
                    <th>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {posts.map((post) => (
                    <tr key={post.id}>
                      <td>
                        <Link href={`/admin/posts/${post.id}`} className="cell-title">
                          {post.title || "Untitled draft"}
                        </Link>
                        <div className="cell-sub">
                          <span>{post.category?.name ?? "No category"}</span>
                          <span aria-hidden="true">·</span>
                          <span>{post.author?.name ?? "No author"}</span>
                          {post.sponsored ? (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="sponsored-label" style={{ padding: "1px 6px", fontSize: 9 }}>
                                Sponsored
                              </span>
                            </>
                          ) : null}
                        </div>
                      </td>
                      <td>
                        <span className={`status-pill status-${post.status}`}>{post.status}</span>
                      </td>
                      <td className="nowrap" style={{ color: "var(--muted)" }}>
                        {dateFor(post)}
                      </td>
                      {user.role === "admin" ? (
                        <td className="nowrap">
                          {post.status === "published" ? (
                            <form action={toggleFeaturedFormAction} className="inline-form">
                              <input type="hidden" name="id" value={post.id} />
                              <input type="hidden" name="featured" value={post.featured ? "false" : "true"} />
                              <input type="hidden" name="return_to" value={currentPath} />
                              <button type="submit" className={`btn btn-sm ${post.featured ? "btn-soft" : "btn-ghost"}`}>
                                {post.featured ? <Star size={13} aria-hidden="true" /> : <StarOff size={13} aria-hidden="true" />}
                                {post.featured ? "Featured" : "Feature"}
                              </button>
                            </form>
                          ) : (
                            <span style={{ color: "var(--muted-2)" }}>Publish first</span>
                          )}
                        </td>
                      ) : null}
                      <td>
                        <div className="row-actions">
                          <Link href={`/admin/posts/${post.id}`} className="btn btn-ghost btn-sm">
                            <Pencil size={13} aria-hidden="true" /> Edit
                          </Link>
                          <Link href={`/admin/preview/${post.id}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                            <Eye size={13} aria-hidden="true" /> Preview
                          </Link>
                          {user.role === "admin" && post.status === "published" ? (
                            <Link href={`/article/${post.slug}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                              <ExternalLink size={13} aria-hidden="true" /> View
                            </Link>
                          ) : null}
                          {user.role === "admin" && post.status !== "published" ? (
                            <form action={setPostStatusFormAction} className="inline-form">
                              <input type="hidden" name="id" value={post.id} />
                              <input type="hidden" name="status" value="published" />
                              <input type="hidden" name="return_to" value={currentPath} />
                              <button type="submit" className="btn btn-soft btn-sm" title="Publish now">
                                <Send size={13} aria-hidden="true" /> Publish now
                              </button>
                            </form>
                          ) : null}
                          <form action={deletePostFormAction} className="inline-form">
                            <input type="hidden" name="id" value={post.id} />
                            <input type="hidden" name="return_to" value={currentPath} />
                            <ConfirmButton
                              message={`Delete “${post.title || "Untitled draft"}”? This cannot be undone.`}
                              className="btn btn-danger btn-sm"
                            >
                              <Trash2 size={13} aria-hidden="true" /> Delete
                            </ConfirmButton>
                          </form>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {user.role === "admin" ? (
        <p style={{ color: "var(--muted-2)", fontSize: 12, marginTop: 14, lineHeight: 1.6 }}>
          Scheduled posts go live automatically when their time arrives. The homepage slider automatically shows the latest six News stories, newest first.
        </p>
      ) : (
        <p style={{ color: "var(--muted-2)", fontSize: 12, marginTop: 14, lineHeight: 1.6 }}>
          Writers see only their own drafts. Once an admin publishes your draft, it moves to the public site and out of this list.
        </p>
      )}
    </>
  );
}
