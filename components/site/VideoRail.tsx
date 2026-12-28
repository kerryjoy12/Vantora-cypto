"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { youtubeEmbedUrl, youtubeThumbnailUrl } from "@/lib/content";
import type { Video } from "@/lib/types";

export function VideoRail({ videos, compact = false }: { videos: Video[]; compact?: boolean }) {
  const main = videos.find((video) => video.featured) ?? videos[0];
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = videos.find((video) => video.id === selectedId) ?? main;

  if (!selected) {
    return (
      <div className="empty-state video-empty">
        <h3>No videos yet</h3>
        <p>Add a YouTube video in the newsroom to fill this player.</p>
      </div>
    );
  }

  const upNext = videos.filter((video) => video.id !== selected.id);

  return (
    <div className={compact ? "video-rail compact" : "video-rail"}>
      <div className="video-frame">
        <iframe
          key={selected.id}
          src={youtubeEmbedUrl(selected.youtube_id)}
          title={selected.title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
      <div className="video-caption">
        <h3 className="video-title">{selected.title}</h3>
        <p className="video-meta">
          {selected.channel ? <span>{selected.channel}</span> : null}
          {selected.channel && selected.duration_label ? <span className="meta-dot" aria-hidden="true" /> : null}
          {selected.duration_label ? <span>{selected.duration_label}</span> : null}
        </p>
      </div>

      {upNext.length > 0 ? (
        <>
          <p className="upnext-label">Up next</p>
          <ul className="upnext-list">
            {upNext.map((video) => (
              <li key={video.id}>
                <button
                  type="button"
                  className={`upnext-item${video.id === selected.id ? " active" : ""}`}
                  onClick={() => setSelectedId(video.id)}
                  aria-label={`Play video: ${video.title}`}
                >
                  <span className="upnext-thumb">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={youtubeThumbnailUrl(video.youtube_id)} alt="" loading="lazy" />
                    <span className="upnext-play" aria-hidden="true">
                      <Play size={12} fill="currentColor" />
                    </span>
                  </span>
                  <span className="upnext-text">
                    <span className="upnext-title">{video.title}</span>
                    <span className="upnext-meta">
                      {video.channel || "VANTORA Video"}
                      {video.duration_label ? ` · ${video.duration_label}` : ""}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}
