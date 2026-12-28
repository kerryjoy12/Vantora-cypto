import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { UserPlus, Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Flash, firstParam } from "@/components/admin/Flash";
import { deleteAuthorAction, saveAuthorAction } from "@/lib/actions/manage";
import { getApprovedUser } from "@/lib/auth";
import { listProfiles } from "@/lib/data/admin";
import { getAuthors } from "@/lib/data/public";
import type { Profile } from "@/lib/types";

export const metadata: Metadata = { title: "Authors" };
export const dynamic = "force-dynamic";

function LoginSelect({ profiles, defaultValue, id }: { profiles: Profile[]; defaultValue?: string | null; id: string }) {
  return (
    <div className="field">
      <label htmlFor={id}>
        Linked login <span className="optional">optional</span>
      </label>
      <select id={id} name="user_id" className="select" defaultValue={defaultValue ?? ""}>
        <option value="">No linked login (admin-only byline)</option>
        {profiles.map((profile) => (
          <option key={profile.id} value={profile.id}>
            {profile.full_name || profile.email} — {profile.email} ({profile.role}, {profile.approved ? "approved" : "pending"})
          </option>
        ))}
      </select>
      <span className="hint">Link an approved writer&apos;s login so they can save their own drafts under this byline.</span>
    </div>
  );
}

export default async function AdminAuthorsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getApprovedUser();
  if (!user) redirect("/admin/login");
  if (user.role !== "admin") redirect("/admin");

  const query = await searchParams;
  const [authors, profiles] = await Promise.all([getAuthors(), listProfiles(user)]);
  const loginFor = (userId: string | null | undefined) => profiles.find((profile) => profile.id === userId);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Authors</h1>
          <p>Authors are the bylines on your stories. Link a writer&apos;s login so they can save drafts under their own name.</p>
        </div>
      </div>

      <Flash saved={firstParam(query.saved)} error={firstParam(query.error)} />

      <div className="manage-grid">
        <section className="admin-card manage-form">
          <div className="admin-card-head">
            <h2>
              <UserPlus size={15} aria-hidden="true" style={{ display: "inline", marginRight: 6, verticalAlign: "-2px" }} />
              Add an author
            </h2>
          </div>
          <div className="admin-card-body">
            <form action={saveAuthorAction}>
              <div className="field">
                <label htmlFor="author-name">Name</label>
                <input id="author-name" name="name" className="input" placeholder="Full name" required minLength={2} maxLength={100} />
              </div>
              <div className="field">
                <label htmlFor="author-slug">
                  Slug <span className="optional">optional</span>
                </label>
                <input id="author-slug" name="slug" className="input" placeholder="full-name" pattern="[a-z0-9-]*" autoComplete="off" />
              </div>
              <div className="field">
                <label htmlFor="author-role">
                  Role title <span className="optional">optional</span>
                </label>
                <input id="author-role" name="role_title" className="input" placeholder="e.g. Markets Reporter" maxLength={100} />
              </div>
              <div className="field">
                <label htmlFor="author-bio">
                  Short bio <span className="optional">optional</span>
                </label>
                <textarea id="author-bio" name="bio" className="textarea" rows={3} maxLength={1200} placeholder="A sentence or two for the author page." />
              </div>
              <div className="field">
                <label htmlFor="author-avatar">
                  Avatar image URL <span className="optional">optional</span>
                </label>
                <input id="author-avatar" name="avatar_url" className="input" placeholder="https://…" inputMode="url" />
                <span className="hint">Leave empty to show the author&apos;s initials.</span>
              </div>
              <LoginSelect profiles={profiles} id="author-user" />
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  Add author
                </button>
              </div>
            </form>
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-card-head">
            <h2>All authors</h2>
            <span style={{ color: "var(--muted-2)", fontSize: 12 }}>{authors.length} total</span>
          </div>
          <div className="admin-card-body flush">
            {authors.length === 0 ? (
              <div className="admin-card-body">
                <div className="empty-state">
                  <h3>No authors yet</h3>
                  <p>Add at least one author before publishing a post.</p>
                </div>
              </div>
            ) : (
              authors.map((author) => {
                const linked = loginFor(author.user_id);
                return (
                  <div className="manage-item" key={author.id}>
                    <div className="manage-item-head">
                      <div>
                        <h3>
                          {author.name}
                          {author.role_title ? <span style={{ color: "var(--muted)", fontWeight: 400 }}> · {author.role_title}</span> : null}
                        </h3>
                        <div className="sub">
                          /author/{author.slug} · {linked ? `Linked to ${linked.email}` : "No linked login"}
                        </div>
                        {author.bio ? <div className="manage-item-body">{author.bio}</div> : null}
                      </div>
                      <form action={deleteAuthorAction}>
                        <input type="hidden" name="id" value={author.id} />
                        <ConfirmButton message={`Delete the author “${author.name}”? If posts use this byline, deletion will be blocked.`}>
                          <Trash2 size={13} aria-hidden="true" /> Delete
                        </ConfirmButton>
                      </form>
                    </div>
                    <details>
                      <summary>Edit author</summary>
                      <form action={saveAuthorAction}>
                        <input type="hidden" name="id" value={author.id} />
                        <div className="input-row">
                          <div className="field">
                            <label htmlFor={`author-name-${author.id}`}>Name</label>
                            <input id={`author-name-${author.id}`} name="name" className="input" defaultValue={author.name} required minLength={2} maxLength={100} />
                          </div>
                          <div className="field">
                            <label htmlFor={`author-slug-${author.id}`}>Slug</label>
                            <input id={`author-slug-${author.id}`} name="slug" className="input" defaultValue={author.slug} pattern="[a-z0-9-]+" required />
                          </div>
                        </div>
                        <div className="field">
                          <label htmlFor={`author-role-${author.id}`}>Role title</label>
                          <input id={`author-role-${author.id}`} name="role_title" className="input" defaultValue={author.role_title} maxLength={100} />
                        </div>
                        <div className="field">
                          <label htmlFor={`author-bio-${author.id}`}>Short bio</label>
                          <textarea id={`author-bio-${author.id}`} name="bio" className="textarea" rows={3} maxLength={1200} defaultValue={author.bio} />
                        </div>
                        <div className="field">
                          <label htmlFor={`author-avatar-${author.id}`}>Avatar image URL</label>
                          <input id={`author-avatar-${author.id}`} name="avatar_url" className="input" defaultValue={author.avatar_url ?? ""} placeholder="https://…" />
                        </div>
                        <LoginSelect profiles={profiles} defaultValue={author.user_id} id={`author-user-${author.id}`} />
                        <div className="form-actions">
                          <button type="submit" className="btn btn-primary btn-sm">
                            Save changes
                          </button>
                        </div>
                      </form>
                    </details>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </>
  );
}
