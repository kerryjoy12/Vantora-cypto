import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Clapperboard,
  FileText,
  FolderOpen,
  Mail,
  PenLine,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import { getApprovedUser } from "@/lib/auth";
import { formatDate, formatDateTime } from "@/lib/content";
import { listAdminPosts, listSubscribers } from "@/lib/data/admin";
import { getVideos } from "@/lib/data/public";
import type { Post } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const user = await getApprovedUser();
  if (!user) redirect("/admin/login");

  const isAdmin = user.role === "admin";
  const [posts, subscribers, videos] = await Promise.all([
    listAdminPosts(user),
    isAdmin ? listSubscribers(user) : Promise.resolve([]),
    isAdmin ? getVideos() : Promise.resolve([]),
  ]);
  const published = posts.filter((post) => post.status === "published");
  const scheduled = posts.filter((post) => post.status === "scheduled");
  const drafts = posts.filter((post) => post.status === "draft");
  const recent = posts.slice(0, 8);

  function dateFor(post: Post): string {
    if (post.status === "published") return formatDate(post.published_at);
    if (post.status === "scheduled") return formatDateTime(post.scheduled_for);
    return `Updated ${formatDate(post.updated_at)}`;
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{user.role === "admin" ? "Newsroom overview" : "Writer desk"}</h1>
          <p>
            {user.role === "admin"
              ? "Track drafts, scheduled stories and live posts. Open a post to edit it, or start a new one."
              : `Welcome, ${user.full_name || "writer"}. This desk shows only your own drafts. An admin publishes them.`}
          </p>
        </div>
        <div className="page-head-actions">
          <Link href="/admin/posts/new" className="btn btn-primary">
            <PenLine size={15} aria-hidden="true" /> Write a post
          </Link>
        </div>
      </div>

      {user.role === "admin" ? (
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-card-label">
              <FileText size={14} aria-hidden="true" /> Published
            </div>
            <div className="stat-card-value">{published.length}</div>
            <div className="stat-card-hint">Live on the public site</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-label">
              <Clapperboard size={14} aria-hidden="true" /> Scheduled
            </div>
            <div className="stat-card-value">{scheduled.length}</div>
            <div className="stat-card-hint">Go live automatically at the set time</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-label">
              <PenLine size={14} aria-hidden="true" /> Drafts
            </div>
            <div className="stat-card-value">{drafts.length}</div>
            <div className="stat-card-hint">Work in progress</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-label">
              <Mail size={14} aria-hidden="true" /> Subscribers
            </div>
            <div className="stat-card-value">{subscribers.length}</div>
            <div className="stat-card-hint">Newsletter signups</div>
          </div>
        </div>
      ) : (
        <div className="stat-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 280px))" }}>
          <div className="stat-card">
            <div className="stat-card-label">
              <PenLine size={14} aria-hidden="true" /> My drafts
            </div>
            <div className="stat-card-value">{drafts.length}</div>
            <div className="stat-card-hint">Only you and admins can see these</div>
          </div>
        </div>
      )}

      <div className="dashboard-grid">
        <section className="admin-card">
          <div className="admin-card-head">
            <div>
              <h2>{user.role === "admin" ? "Recent posts" : "My recent drafts"}</h2>
              <p>{user.role === "admin" ? "All drafts, scheduled and published stories." : "Saved drafts that are waiting for review."}</p>
            </div>
            <Link href="/admin/posts" className="text-link">
              See all <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>
          <div className="admin-card-body flush">
            {recent.length === 0 ? (
              <div className="admin-card-body">
                <div className="empty-state">
                  <h3>No posts yet</h3>
                  <p>Start with a title and a summary. You can save it as a draft first.</p>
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
                      <th>
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map((post) => (
                      <tr key={post.id}>
                        <td>
                          <Link href={`/admin/posts/${post.id}`} className="cell-title">
                            {post.title || "Untitled draft"}
                          </Link>
                          <div className="cell-sub">
                            <span>{post.category?.name ?? "No category"}</span>
                            <span aria-hidden="true">·</span>
                            <span>{post.author?.name ?? "No author"}</span>
                            {post.featured && post.status === "published" ? (
                              <span className="star-badge">
                                <Star size={10} aria-hidden="true" /> Slider
                              </span>
                            ) : null}
                          </div>
                        </td>
                        <td>
                          <span className={`status-pill status-${post.status}`}>{post.status}</span>
                        </td>
                        <td className="nowrap">{dateFor(post)}</td>
                        <td className="nowrap">
                          <Link href={`/admin/posts/${post.id}`} className="btn btn-ghost btn-sm">
                            Edit
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        <div style={{ display: "grid", gap: 18 }}>
          <section className="admin-card">
            <div className="admin-card-head">
              <h3>Story pipeline</h3>
            </div>
            <ul className="status-list">
              <li>
                <span className="label">
                  <span className="status-dot" style={{ width: 7, height: 7, borderRadius: "50%", background: "#6ee7b7" }} />
                  Published
                </span>
                <span className="num">{published.length}</span>
              </li>
              <li>
                <span className="label">
                  <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--accent-bright)" }} />
                  Scheduled
                </span>
                <span className="num">{scheduled.length}</span>
              </li>
              <li>
                <span className="label">
                  <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--muted)" }} />
                  Drafts
                </span>
                <span className="num">{drafts.length}</span>
              </li>
              <li>
                <span className="label">
                  <Star size={13} aria-hidden="true" /> In homepage slider
                </span>
                <span className="num">{published.filter((post) => post.featured).length}</span>
              </li>
            </ul>
          </section>

          {user.role === "admin" ? (
            <>
              <section className="admin-card">
                <div className="admin-card-head">
                  <h3>Manage the newsroom</h3>
                </div>
                <div className="admin-card-body">
                  <div className="quick-links">
                    <Link href="/admin/categories" className="quick-link">
                      <FolderOpen size={15} aria-hidden="true" /> Categories
                    </Link>
                    <Link href="/admin/authors" className="quick-link">
                      <Users size={15} aria-hidden="true" /> Authors
                    </Link>
                    <Link href="/admin/videos" className="quick-link">
                      <Clapperboard size={15} aria-hidden="true" /> Videos ({videos.length})
                    </Link>
                    <Link href="/admin/users" className="quick-link">
                      <ShieldCheck size={15} aria-hidden="true" /> Team & access
                    </Link>
                  </div>
                </div>
              </section>
              <section className="admin-card">
                <div className="admin-card-head">
                  <h3>Writer workflow</h3>
                </div>
                <div className="admin-card-body">
                  <p style={{ color: "var(--muted)", fontSize: 12.5, lineHeight: 1.6 }}>
                    New accounts start unapproved. Approve writers on the <Link href="/admin/users" className="text-link">Team &amp; access</Link> page, then link each writer to an author on the <Link href="/admin/authors" className="text-link">Authors</Link> page. Writers can then save and preview their own drafts. Only admins can publish, schedule, feature or delete live posts.
                  </p>
                </div>
              </section>
            </>
          ) : null}
        </div>
      </div>
    </>
  );
}
