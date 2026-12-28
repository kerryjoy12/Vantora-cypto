import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Play } from "lucide-react";
import { VideoRail } from "@/components/site/VideoRail";
import { SITE_NAME, siteUrl } from "@/lib/constants";
import { formatDate, youtubeThumbnailUrl } from "@/lib/content";
import { getVideos } from "@/lib/data/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Videos — crypto explained on screen",
  description:
    "Watch VANTORA's video desk: plain-English explainers on Bitcoin, Ethereum, liquidity, market structure and decentralised finance.",
  alternates: { canonical: "/videos" },
  openGraph: {
    type: "website",
    title: `Videos | ${SITE_NAME}`,
    description: "Plain-English crypto explainers on screen.",
    url: `${siteUrl()}/videos`,
    images: [{ url: "/images/og-vantora.png", width: 1200, height: 630, alt: `${SITE_NAME} videos` }],
  },
  twitter: { card: "summary_large_image", title: `Videos | ${SITE_NAME}`, description: "Plain-English crypto explainers on screen.", images: ["/images/og-vantora.png"] },
};

export default async function VideosPage() {
  const videos = await getVideos();

  return (
    <div className="container category-page">
      <header className="page-hero">
        <span className="eyebrow">Video desk</span>
        <h1>Videos</h1>
        <p>Clear, visual explanations of how crypto markets and networks work. Pick a video from the list to play it.</p>
      </header>

      <div className="videos-layout">
        <VideoRail videos={videos} />
      </div>

      {videos.length > 0 ? (
        <section className="section-block" aria-label="All videos">
          <div className="section-head">
            <div>
              <h2>All videos</h2>
              <p>{videos.length} videos in the library.</p>
            </div>
          </div>
          <div className="card-grid-3">
            {videos.map((video) => (
              <article className="story-card" key={video.id}>
                <a
                  href={`https://www.youtube.com/watch?v=${video.youtube_id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="card-media video-thumb-link"
                  aria-label={`Watch ${video.title} on YouTube`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={youtubeThumbnailUrl(video.youtube_id)} alt="" loading="lazy" />
                  <span className="video-play-badge" aria-hidden="true">
                    <Play size={16} fill="currentColor" />
                  </span>
                </a>
                <div className="card-body">
                  <h3 className="card-title">
                    <a href={`https://www.youtube.com/watch?v=${video.youtube_id}`} target="_blank" rel="noopener noreferrer">
                      {video.title}
                    </a>
                  </h3>
                  {video.description ? <p className="card-summary">{video.description}</p> : null}
                  <div className="meta-row">
                    <span>{video.channel || "VANTORA Video"}</span>
                    <span className="meta-dot" aria-hidden="true" />
                    <span>{video.duration_label || "Video"}</span>
                    <span className="meta-dot" aria-hidden="true" />
                    <time dateTime={video.published_at}>{formatDate(video.published_at)}</time>
                  </div>
                  <div style={{ marginTop: 10 }}>
                    <a
                      href={`https://www.youtube.com/watch?v=${video.youtube_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link"
                    >
                      Watch on YouTube <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : (
        <div className="empty-state" style={{ marginTop: 20 }}>
          <h3>No videos yet</h3>
          <p>Add a YouTube video in the newsroom and it will appear here.</p>
          <div style={{ marginTop: 14 }}>
            <Link href="/" className="btn btn-ghost btn-sm">
              Back to the homepage
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
