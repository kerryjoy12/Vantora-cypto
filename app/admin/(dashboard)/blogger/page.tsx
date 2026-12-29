import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  Play,
  Pause,
  RefreshCw,
  Trash2,
  Wifi,
  Plus,
} from "lucide-react";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Flash, firstParam } from "@/components/admin/Flash";
import { getApprovedUser } from "@/lib/auth";
import { listBloggerSources, listSyncRuns } from "@/lib/data/blogger";
import {
  saveBloggerSourceAction,
  deleteBloggerSourceAction,
  testBloggerSourceAction,
  syncBloggerSourceAction,
  syncAllBloggerSourcesAction,
  toggleBloggerSourceAction,
} from "@/lib/actions/blogger";

export const metadata: Metadata = { title: "Blogger sources" };
export const dynamic = "force-dynamic";

function formatDate(value: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString();
}

export default async function BloggerPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getApprovedUser();
  if (!user) redirect("/admin/login");
  if (user.role !== "admin") redirect("/admin");

  const query = await searchParams;
  const [sources, runs] = await Promise.all([listBloggerSources(), listSyncRuns()]);

  const totals = sources.reduce(
    (acc, s) => ({
      connected: acc.connected + (s.status === "connected" ? 1 : 0),
      detected: acc.detected + s.detected_count,
      imported: acc.imported + s.imported_count,
      failed: acc.failed + s.failed_count,
      duplicates: acc.duplicates + s.duplicate_count,
    }),
    { connected: 0, detected: 0, imported: 0, failed: 0, duplicates: 0 },
  );

  const lastSync = sources
    .map((s) => s.last_sync_at)
    .filter(Boolean)
    .sort()
    .pop();

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Blogger sources</h1>
          <p>Connect up to three Blogger websites. Each source syncs independently every 5 minutes.</p>
        </div>
        <div className="page-head-actions">
          <form action={syncAllBloggerSourcesAction}>
            <button type="submit" className="btn btn-primary btn-sm">
              <RefreshCw size={14} aria-hidden="true" /> Sync all sources
            </button>
          </form>
        </div>
      </div>

      <Flash saved={firstParam(query.saved)} error={firstParam(query.error)} />

      <div className="stat-grid" style={{ marginBottom: 18 }}>
        <div className="stat-card"><div className="stat-card-label">Connected sources</div><div className="stat-card-value">{totals.connected} / {sources.length}</div></div>
        <div className="stat-card"><div className="stat-card-label">Articles detected</div><div className="stat-card-value">{totals.detected}</div></div>
        <div className="stat-card"><div className="stat-card-label">Imported</div><div className="stat-card-value">{totals.imported}</div></div>
        <div className="stat-card"><div className="stat-card-label">Duplicates</div><div className="stat-card-value">{totals.duplicates}</div></div>
        <div className="stat-card"><div className="stat-card-label">Failed imports</div><div className="stat-card-value">{totals.failed}</div></div>
        <div className="stat-card"><div className="stat-card-label">Last sync</div><div className="stat-card-value" style={{ fontSize: 14 }}>{formatDate(lastSync ?? null)}</div></div>
      </div>

      {/* Add source form */}
      <section className="admin-card" style={{ marginBottom: 18 }}>
        <div className="admin-card-head">
          <h2><Plus size={15} aria-hidden="true" style={{ display: "inline", marginRight: 6, verticalAlign: "-2px" }} /> Add a Blogger source</h2>
        </div>
        <div className="admin-card-body">
          <form action={saveBloggerSourceAction}>
            <input type="hidden" name="id" value="" />
            <div className="input-row">
              <div className="field">
                <label htmlFor="src-name">Website name</label>
                <input id="src-name" name="name" className="input" placeholder="e.g. Vantora Buzz" required />
              </div>
              <div className="field">
                <label htmlFor="src-site">Website URL</label>
                <input id="src-site" name="site_url" className="input" placeholder="https://www.vantora.buzz" />
              </div>
            </div>
            <div className="field">
              <label htmlFor="src-feed">RSS/Atom feed URL</label>
              <input id="src-feed" name="feed_url" className="input" placeholder="https://www.vantora.buzz/feeds/posts/default" required />
              <span className="hint">Blogger feed URL, e.g. https://yourblog.blogspot.com/feeds/posts/default</span>
            </div>
            <div className="field">
              <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <input type="checkbox" name="enabled" defaultChecked /> Enabled
              </label>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary btn-sm">Add source</button>
            </div>
          </form>
        </div>
      </section>

      {/* Sources list */}
      {sources.length === 0 ? (
        <section className="admin-card" style={{ marginBottom: 18 }}>
          <div className="admin-card-body">
            <div className="empty-state">
              <h3>No Blogger sources yet</h3>
              <p>Add your first source above. The first address is https://www.vantora.buzz/</p>
            </div>
          </div>
        </section>
      ) : (
        sources.map((source) => (
          <section className="admin-card" key={source.id} style={{ marginBottom: 18 }}>
            <div className="admin-card-head">
              <div>
                <h2>{source.name}</h2>
                <p style={{ color: "var(--muted)", fontSize: 12 }}>
                  {source.site_url} · <span className={`status-pill status-${source.status === "connected" ? "published" : "draft"}`}>{source.status}</span>
                  {!source.enabled ? " · paused" : ""}
                </p>
              </div>
            </div>
            <div className="admin-card-body">
              <div className="stat-grid" style={{ marginBottom: 12 }}>
                <div className="stat-card"><div className="stat-card-label">Detected</div><div className="stat-card-value">{source.detected_count}</div></div>
                <div className="stat-card"><div className="stat-card-label">Imported</div><div className="stat-card-value">{source.imported_count}</div></div>
                <div className="stat-card"><div className="stat-card-label">Duplicates</div><div className="stat-card-value">{source.duplicate_count}</div></div>
                <div className="stat-card"><div className="stat-card-label">Failed</div><div className="stat-card-value">{source.failed_count}</div></div>
              </div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 12 }}>
                Feed: {source.feed_url}<br />
                Last sync: {formatDate(source.last_sync_at)} · Last success: {formatDate(source.last_success_at)}<br />
                {source.last_error ? <span style={{ color: "var(--danger, #f87171)" }}>Error: {source.last_error}</span> : null}
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
                <form action={syncBloggerSourceAction}>
                  <input type="hidden" name="id" value={source.id} />
                  <button type="submit" className="btn btn-primary btn-sm"><RefreshCw size={13} aria-hidden="true" /> Sync now</button>
                </form>
                <form action={testBloggerSourceAction}>
                  <input type="hidden" name="id" value={source.id} />
                  <button type="submit" className="btn btn-ghost btn-sm"><Wifi size={13} aria-hidden="true" /> Test connection</button>
                </form>
                <form action={toggleBloggerSourceAction}>
                  <input type="hidden" name="id" value={source.id} />
                  <button type="submit" className="btn btn-ghost btn-sm">
                    {source.enabled ? <><Pause size={13} aria-hidden="true" /> Pause</> : <><Play size={13} aria-hidden="true" /> Resume</>}
                  </button>
                </form>
                <form action={deleteBloggerSourceAction}>
                  <input type="hidden" name="id" value={source.id} />
                  <ConfirmButton message={`Delete source "${source.name}"?`}>
                    <Trash2 size={13} aria-hidden="true" /> Delete
                  </ConfirmButton>
                </form>
              </div>

              {/* Edit form */}
              <details>
                <summary style={{ cursor: "pointer", fontSize: 13, color: "var(--muted)" }}>Edit source</summary>
                <form action={saveBloggerSourceAction} style={{ marginTop: 12 }}>
                  <input type="hidden" name="id" value={source.id} />
                  <div className="input-row">
                    <div className="field">
                      <label>Website name</label>
                      <input name="name" className="input" defaultValue={source.name} required />
                    </div>
                    <div className="field">
                      <label>Website URL</label>
                      <input name="site_url" className="input" defaultValue={source.site_url} />
                    </div>
                  </div>
                  <div className="field">
                    <label>Feed URL</label>
                    <input name="feed_url" className="input" defaultValue={source.feed_url} required />
                  </div>
                  <div className="field">
                    <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <input type="checkbox" name="enabled" defaultChecked={source.enabled} /> Enabled
                    </label>
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary btn-sm">Save changes</button>
                  </div>
                </form>
              </details>
            </div>
          </section>
        ))
      )}

      {/* Sync history */}
      <section className="admin-card">
        <div className="admin-card-head">
          <h2>Recent synchronization history</h2>
          <span style={{ color: "var(--muted-2)", fontSize: 12 }}>{runs.length} runs</span>
        </div>
        <div className="admin-card-body flush">
          {runs.length === 0 ? (
            <div className="admin-card-body">
              <div className="empty-state"><h3>No sync runs yet</h3><p>Run a sync to see history here.</p></div>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Source</th>
                    <th>Started</th>
                    <th>Status</th>
                    <th>Detected</th>
                    <th>Imported</th>
                    <th>Duplicates</th>
                    <th>Failed</th>
                  </tr>
                </thead>
                <tbody>
                  {runs.slice(0, 50).map((run) => {
                    const src = sources.find((s) => s.id === run.source_id);
                    return (
                      <tr key={run.id}>
                        <td>{src?.name ?? run.source_id}</td>
                        <td className="nowrap">{formatDate(run.started_at)}</td>
                        <td><span className={`status-pill status-${run.status === "success" ? "published" : "draft"}`}>{run.status}</span></td>
                        <td>{run.detected}</td>
                        <td>{run.imported}</td>
                        <td>{run.duplicates}</td>
                        <td>{run.failed}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
