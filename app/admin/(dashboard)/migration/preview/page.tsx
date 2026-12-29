import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, CheckSquare } from "lucide-react";
import { getApprovedUser } from "@/lib/auth";
import { loadPreview } from "@/lib/blogger/storage";
import { importSelectedAction, clearPreviewAction } from "@/lib/actions/migration";
import { formatDate } from "@/lib/content";

export const metadata = { title: "Migration preview" };
export const dynamic = "force-dynamic";

export default async function MigrationPreviewPage() {
  const user = await getApprovedUser();
  if (!user) redirect("/admin/login");
  if (user.role !== "admin") redirect("/admin");

  const preview = (await loadPreview()) as { fileName?: string; posts?: Array<Record<string, unknown>> } | null;
  if (!preview || !Array.isArray(preview.posts)) redirect("/admin/migration");

  const posts = preview.posts as Array<Record<string, unknown>>;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Migration preview</h1>
          <p>{posts.length} articles detected in {String(preview.fileName)}. Review dates, images and categories before importing.</p>
        </div>
        <div className="page-head-actions">
          <Link href="/admin/migration" className="btn btn-ghost btn-sm"><ArrowLeft size={14} /> Back</Link>
        </div>
      </div>

      <form action={importSelectedAction}>
        <section className="admin-card" style={{ marginBottom: 14 }}>
          <div className="admin-card-body" style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            <button type="submit" className="btn btn-primary">
              <CheckSquare size={14} aria-hidden="true" /> Import selected
            </button>
            <span style={{ color: "var(--muted)", fontSize: 12 }}>
              Uncheck any article to skip it. Duplicates are detected automatically.
            </span>
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-card-body flush">
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th style={{ width: 36 }}><input type="checkbox" defaultChecked aria-label="Select all" /></th>
                    <th>Title</th>
                    <th>Published</th>
                    <th>Image</th>
                    <th>Category</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {posts.map((p) => (
                    <tr key={String(p.bloggerId)}>
                      <td>
                        <input type="checkbox" name="selected" value={String(p.bloggerId)} defaultChecked />
                      </td>
                      <td>
                        <div className="cell-title">{String(p.title)}</div>
                        <div className="cell-sub">
                          <span>{(p.labels as string[]).slice(0, 4).join(", ")}</span>
                        </div>
                      </td>
                      <td className="nowrap">{formatDate(String(p.published ?? ""))}</td>
                      <td>
                        {p.coverImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={String(p.coverImage)} alt="" style={{ width: 48, height: 32, objectFit: "cover", borderRadius: 4 }} />
                        ) : (
                          <span style={{ color: "var(--muted-2)", fontSize: 11 }}>none</span>
                        )}
                      </td>
                      <td>
                        {p.matchedCategoryName ? (
                          <span>{String(p.matchedCategoryName)}</span>
                        ) : (
                          <span style={{ color: "var(--danger, #f87171)" }}>Unmatched</span>
                        )}
                      </td>
                      <td><span className="status-pill">{String(p.status)}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </form>

      <form action={clearPreviewAction} style={{ marginTop: 14 }}>
        <button type="submit" className="btn btn-ghost btn-sm">Clear preview</button>
      </form>
    </>
  );
}
