import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Clapperboard, ExternalLink, Star, Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Flash, firstParam } from "@/components/admin/Flash";
import { deleteVideoAction, saveVideoAction } from "@/lib/actions/manage";
import { getApprovedUser } from "@/lib/auth";
import { formatDate, toDateTimeLocalValue, youtubeThumbnailUrl } from "@/lib/content";
import { getVideos } from "@/lib/data/public";

export const metadata: Metadata = { title: "Videos" };
export const dynamic = "force-dynamic";

export default async function AdminVideosPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getApprovedUser();
  if (!user) redirect("/admin/login");
  if (user.role !== "admin") redirect("/admin");

  const query = await searchParams;
  const videos = await getVideos();
  const nowLocal = toDateTimeLocalValue(new Date().toISOString());

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Videos</h1>
          <p>The homepage player and the Videos page use this list. The main player is the featured video, or the newest one if none is featured. Only one video can be featured at a time.</p>
        </div>
      </div>

      <Flash saved={firstParam(query.saved)} error={firstParam(query.error)} />

      <div className="manage-grid">
        <section className="admin-card manage-form">
          <div className="admin-card-head">
            <h2>
              <Clapperboard size={15} aria-hidden="true" style={{ display: "inline", marginRight: 6, verticalAlign: "-2px" }} />
              Add a video
            </h2>
          </div>
          <div className="admin-card-body">
            <form action={saveVideoAction}>
              <div className="field">
                <label htmlFor="video-title">Title</label>
                <input id="video-title" name="title" className="input" placeholder="Video title" required minLength={3} maxLength={200} />
              </div>
              <div className="field">
                <label htmlFor="video-url">YouTube link or ID</label>
                <input id="video-url" name="youtube_id" className="input" placeholder="https://www.youtube.com/watch?v=…" required autoComplete="off" />
                <span className="hint">Paste a full YouTube link or the 11-character video ID.</span>
              </div>
              <div className="field">
                <label htmlFor="video-channel">
                  Channel or creator <span className="optional">optional</span>
                </label>
                <input id="video-channel" name="channel" className="input" placeholder="e.g. Coin Bureau" maxLength={100} />
              </div>
              <div className="input-row">
                <div className="field">
                  <label htmlFor="video-duration">
                    Duration label <span className="optional">optional</span>
                  </label>
                  <input id="video-duration" name="duration_label" className="input" placeholder="e.g. 12 min" maxLength={30} />
                </div>
                <div className="field">
                  <label htmlFor="video-date">Published date (UTC)</label>
                  <input id="video-date" name="published_at_local" type="datetime-local" className="input" defaultValue={nowLocal} />
                </div>
              </div>
              <div className="field">
                <label htmlFor="video-desc">
                  Description <span className="optional">optional</span>
                </label>
                <textarea id="video-desc" name="description" className="textarea" rows={3} maxLength={1200} placeholder="What will readers learn from this video?" />
              </div>
              <label className="check-row" htmlFor="video-featured">
                <input id="video-featured" type="checkbox" name="featured" />
                <span>
                  <strong>Feature as the main video</strong>
                  <span>Shows in the large player on the homepage and Videos page.</span>
                </span>
              </label>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  Add video
                </button>
              </div>
            </form>
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-card-head">
            <h2>Video library</h2>
            <span style={{ color: "var(--muted-2)", fontSize: 12 }}>{videos.length} total</span>
          </div>
          <div className="admin-card-body flush">
            {videos.length === 0 ? (
              <div className="admin-card-body">
                <div className="empty-state">
                  <h3>No videos yet</h3>
                  <p>Add a YouTube video to fill the homepage player.</p>
                </div>
              </div>
            ) : (
              videos.map((video) => (
                <div className="manage-item" key={video.id}>
                  <div className="manage-item-head">
                    <div style={{ display: "flex", gap: 12, minWidth: 0 }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={youtubeThumbnailUrl(video.youtube_id)} alt="" className="video-thumb" loading="lazy" />
                      <div style={{ minWidth: 0 }}>
                        <h3>
                          {video.featured ? (
                            <span className="star-badge" style={{ marginRight: 6 }}>
                              <Star size={10} aria-hidden="true" /> Main
                            </span>
                          ) : null}
                          {video.title}
                        </h3>
                        <div className="sub">
                          {video.channel || "Unknown channel"}
                          {video.duration_label ? ` · ${video.duration_label}` : ""} · {formatDate(video.published_at)}
                        </div>
                        {video.description ? <div className="manage-item-body">{video.description}</div> : null}
                        <div className="row-actions" style={{ marginTop: 8 }}>
                          <a href={`https://www.youtube.com/watch?v=${video.youtube_id}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                            <ExternalLink size={12} aria-hidden="true" /> Open on YouTube
                          </a>
                        </div>
                      </div>
                    </div>
                    <form action={deleteVideoAction}>
                      <input type="hidden" name="id" value={video.id} />
                      <ConfirmButton message={`Remove “${video.title}” from the video list?`}>
                        <Trash2 size={13} aria-hidden="true" /> Delete
                      </ConfirmButton>
                    </form>
                  </div>
                  <details>
                    <summary>Edit video</summary>
                    <form action={saveVideoAction}>
                      <input type="hidden" name="id" value={video.id} />
                      <div className="field">
                        <label htmlFor={`video-title-${video.id}`}>Title</label>
                        <input id={`video-title-${video.id}`} name="title" className="input" defaultValue={video.title} required minLength={3} maxLength={200} />
                      </div>
                      <div className="input-row">
                        <div className="field">
                          <label htmlFor={`video-url-${video.id}`}>YouTube link or ID</label>
                          <input id={`video-url-${video.id}`} name="youtube_id" className="input" defaultValue={video.youtube_id} required />
                        </div>
                        <div className="field">
                          <label htmlFor={`video-channel-${video.id}`}>Channel or creator</label>
                          <input id={`video-channel-${video.id}`} name="channel" className="input" defaultValue={video.channel} maxLength={100} />
                        </div>
                      </div>
                      <div className="input-row">
                        <div className="field">
                          <label htmlFor={`video-duration-${video.id}`}>Duration label</label>
                          <input id={`video-duration-${video.id}`} name="duration_label" className="input" defaultValue={video.duration_label} maxLength={30} />
                        </div>
                        <div className="field">
                          <label htmlFor={`video-date-${video.id}`}>Published date (UTC)</label>
                          <input
                            id={`video-date-${video.id}`}
                            name="published_at_local"
                            type="datetime-local"
                            className="input"
                            defaultValue={toDateTimeLocalValue(video.published_at)}
                          />
                        </div>
                      </div>
                      <div className="field">
                        <label htmlFor={`video-desc-${video.id}`}>Description</label>
                        <textarea id={`video-desc-${video.id}`} name="description" className="textarea" rows={3} maxLength={1200} defaultValue={video.description} />
                      </div>
                      <label className="check-row" htmlFor={`video-featured-${video.id}`}>
                        <input id={`video-featured-${video.id}`} type="checkbox" name="featured" defaultChecked={video.featured} />
                        <span>
                          <strong>Feature as the main video</strong>
                          <span>Other videos stop being featured.</span>
                        </span>
                      </label>
                      <div className="form-actions">
                        <button type="submit" className="btn btn-primary btn-sm">
                          Save changes
                        </button>
                      </div>
                    </form>
                  </details>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </>
  );
}
