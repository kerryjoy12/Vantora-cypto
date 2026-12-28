import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldCheck, UserCheck } from "lucide-react";
import { Flash, firstParam } from "@/components/admin/Flash";
import { updateUserAccessAction } from "@/lib/actions/manage";
import { getApprovedUser } from "@/lib/auth";
import { formatDate, initials } from "@/lib/content";
import { listProfiles } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Team & access" };
export const dynamic = "force-dynamic";

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getApprovedUser();
  if (!user) redirect("/admin/login");
  if (user.role !== "admin") redirect("/admin");

  const query = await searchParams;
  const profiles = await listProfiles(user);
  const pending = profiles.filter((profile) => !profile.approved);
  const approved = profiles.filter((profile) => profile.approved);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Team &amp; access</h1>
          <p>Only approved users can enter the dashboard. Admins can do everything. Writers can create, edit and preview only their own drafts. New sign-ups start unapproved.</p>
        </div>
      </div>

      <Flash saved={firstParam(query.saved)} error={firstParam(query.error)} />

      <div className="stat-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 250px))" }}>
        <div className="stat-card">
          <div className="stat-card-label">
            <UserCheck size={14} aria-hidden="true" /> Approved users
          </div>
          <div className="stat-card-value">{approved.length}</div>
          <div className="stat-card-hint">Can enter the dashboard</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">
            <ShieldCheck size={14} aria-hidden="true" /> Waiting for approval
          </div>
          <div className="stat-card-value">{pending.length}</div>
          <div className="stat-card-hint">Cannot enter until approved</div>
        </div>
      </div>

      <div className="alert alert-info" style={{ marginBottom: 18 }}>
        <ShieldCheck size={16} aria-hidden="true" style={{ flex: "none", marginTop: 2 }} />
        <span>
          <strong>Before a writer can save a draft,</strong> link their login to an author on the Authors page. Keep at least one approved admin at all times.
        </span>
      </div>

      <section className="admin-card">
        <div className="admin-card-head">
          <h2>All accounts</h2>
          <span style={{ color: "var(--muted-2)", fontSize: 12 }}>{profiles.length} total</span>
        </div>
        <div className="admin-card-body flush">
          {profiles.length === 0 ? (
            <div className="admin-card-body">
              <div className="empty-state">
                <h3>No accounts yet</h3>
                <p>Create the first admin account with the setup steps in the README.</p>
              </div>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Person</th>
                    <th>Joined</th>
                    <th>Status</th>
                    <th>Role and approval</th>
                  </tr>
                </thead>
                <tbody>
                  {profiles.map((profile) => {
                    const isSelf = profile.id === user.id;
                    return (
                      <tr key={profile.id}>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <span className="admin-avatar" aria-hidden="true">
                              {initials(profile.full_name || profile.email)}
                            </span>
                            <div style={{ minWidth: 0 }}>
                              <span className="cell-title" style={{ maxWidth: 260 }}>
                                {profile.full_name || "Unnamed user"} {isSelf ? <span style={{ color: "var(--accent-bright)", fontWeight: 500 }}>· you</span> : null}
                              </span>
                              <div className="cell-sub">{profile.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="nowrap" style={{ color: "var(--muted)" }}>
                          {formatDate(profile.created_at)}
                        </td>
                        <td>
                          <span className={`status-pill ${profile.approved ? "status-published" : "status-draft"}`}>
                            {profile.approved ? "Approved" : "Pending"}
                          </span>
                        </td>
                        <td>
                          <div className="row-actions">
                            <form action={updateUserAccessAction} className="inline-form">
                              <input type="hidden" name="id" value={profile.id} />
                              <label htmlFor={`role-${profile.id}`} className="sr-only">
                                Role for {profile.email}
                              </label>
                              <select id={`role-${profile.id}`} name="role" className="select select-sm" defaultValue={profile.role}>
                                <option value="writer">Writer</option>
                                <option value="admin">Admin</option>
                              </select>
                              <label htmlFor={`approved-${profile.id}`} style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, color: "var(--muted)" }}>
                                <input
                                  id={`approved-${profile.id}`}
                                  type="checkbox"
                                  name="approved"
                                  value="on"
                                  defaultChecked={profile.approved}
                                  style={{ accentColor: "var(--accent)" }}
                                />
                                Approved
                              </label>
                              <button type="submit" className="btn btn-ghost btn-sm">
                                Update
                              </button>
                            </form>
                            {!profile.approved ? (
                              <form action={updateUserAccessAction} className="inline-form">
                                <input type="hidden" name="id" value={profile.id} />
                                <input type="hidden" name="role" value="writer" />
                                <input type="hidden" name="approved" value="true" />
                                <button type="submit" className="btn btn-primary btn-sm">
                                  <UserCheck size={13} aria-hidden="true" /> Approve as writer
                                </button>
                              </form>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <div className="admin-card" style={{ marginTop: 18 }}>
        <div className="admin-card-head">
          <h2>What each role can do</h2>
        </div>
        <div className="admin-card-body">
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Admin</th>
                  <th>Writer</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>See all posts</td>
                  <td>Yes</td>
                  <td>No — own drafts only</td>
                </tr>
                <tr>
                  <td>Create, edit and preview drafts</td>
                  <td>Yes</td>
                  <td>Yes — own drafts only</td>
                </tr>
                <tr>
                  <td>Publish, schedule, feature, unpublish or delete</td>
                  <td>Yes</td>
                  <td>No</td>
                </tr>
                <tr>
                  <td>Manage categories, authors, videos, subscribers and team</td>
                  <td>Yes</td>
                  <td>No</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
