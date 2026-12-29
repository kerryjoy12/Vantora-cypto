import Link from "next/link";
import { redirect } from "next/navigation";
import { getApprovedUser } from "@/lib/auth";
import { loadResults } from "@/lib/blogger/storage";

export const metadata = { title: "Migration results" };
export const dynamic = "force-dynamic";

export default async function MigrationResultsPage() {
  const user = await getApprovedUser();
  if (!user) redirect("/admin/login");
  if (user.role !== "admin") redirect("/admin");

  const results = await loadResults() as Record<string, unknown> | null;
  if (!results) redirect("/admin/migration");

  const items = (results.items as Array<Record<string, unknown>>) ?? [];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Migration results</h1>
          <p>Import finished. Review the summary below.</p>
        </div>
        <div className="page-head-actions">
          <Link href="/admin/posts" className="btn btn-primary">View posts</Link>
          <Link href="/admin/migration" className="btn btn-ghost btn-sm">New migration</Link>
        </div>
      </div>

      <div className="stat-grid" style={{ marginBottom: 18 }}>
        <div className="stat-card"><div className="stat-card-label">Detected</div><div className="stat-card-value">{Number(results.total ?? 0)}</div></div>
        <div className="stat-card"><div className="stat-card-label">Imported</div><div className="stat-card-value">{Number(results.imported ?? 0)}</div></div>
        <div className="stat-card"><div className="stat-card-label">Duplicates</div><div className="stat-card-value">{Number(results.duplicates ?? 0)}</div></div>
        <div className="stat-card"><div className="stat-card-label">Failed</div><div className="stat-card-value">{Number(results.failed ?? 0)}</div></div>
        <div className="stat-card"><div className="stat-card-label">Missing images</div><div className="stat-card-value">{Number(results.missingImages ?? 0)}</div></div>
        <div className="stat-card"><div className="stat-card-label">Unmatched categories</div><div className="stat-card-value">{Number(results.unmatchedCategories ?? 0)}</div></div>
      </div>

      <section className="admin-card">
        <div className="admin-card-body flush">
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Category</th>
                  <th>Published</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it, idx) => (
                  <tr key={idx}>
                    <td>{String(it.title ?? "")}</td>
                    <td><span className={`status-pill status-${it.status === "imported" ? "published" : "draft"}`}>{String(it.status)}</span></td>
                    <td>{String(it.category ?? "—")}</td>
                    <td className="nowrap">{String(it.publishedAt ?? "")}</td>
                    <td style={{ fontSize: 11, color: "var(--muted)" }}>
                      {it.error ? String(it.error) : (it.imageError ? `Image: ${String(it.imageError)}` : (it.message ? String(it.message) : "OK"))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
