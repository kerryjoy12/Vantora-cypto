"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatDate, readingTimeLabel } from "@/lib/content";
import type { Post } from "@/lib/types";

const AUTO_MS = 7_000;

export function FeaturedSlider({ posts }: { posts: Post[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const regionRef = useRef<HTMLDivElement>(null);
  const count = posts.length;

  const go = useCallback(
    (next: number) => {
      if (count === 0) return;
      setIndex(((next % count) + count) % count);
    },
    [count],
  );

  useEffect(() => {
    if (paused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % count), AUTO_MS);
    return () => window.clearInterval(timer);
  }, [paused, count]);

  if (count === 0) {
    return (
      <div className="slider slider-empty">
        <div className="empty-state">
          <h3>No featured stories yet</h3>
          <p>Publish a post and mark it as featured in the newsroom to show it here.</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={regionRef}
      className="slider"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured stories"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") go(index - 1);
        if (event.key === "ArrowRight") go(index + 1);
      }}
    >
      <div className="slider-frame">
        {posts.map((post, slideIndex) => {
          const active = slideIndex === index;
          return (
            <article
              key={post.id}
              className={`slider-slide${active ? " active" : ""}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${slideIndex + 1} of ${count}`}
              aria-hidden={!active}
              inert={!active ? true : undefined}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="slider-image"
                src={post.cover_image_url || "/images/og-vantora.png"}
                alt={post.cover_image_alt || post.title}
                loading={slideIndex === 0 ? "eager" : "lazy"}
              />
              <div className="slider-overlay">
                <div className="slider-kicker">
                  {post.category ? (
                    <Link href={`/${post.category.slug}`} className="category-pill" tabIndex={active ? undefined : -1}>
                      {post.category.name}
                    </Link>
                  ) : null}
                  {post.sponsored ? (
                    <span className="sponsored-label">Sponsored{post.sponsor_name ? ` · ${post.sponsor_name}` : ""}</span>
                  ) : null}
                </div>
                <h2 className="slider-title">
                  <Link href={`/article/${post.slug}`} tabIndex={active ? undefined : -1}>
                    {post.title}
                  </Link>
                </h2>
                {post.summary ? <p className="slider-summary">{post.summary}</p> : null}
                <div className="meta-row slider-meta">
                  {post.author ? (
                    <>
                      <Link href={`/author/${post.author.slug}`} tabIndex={active ? undefined : -1}>
                        {post.author.name}
                      </Link>
                      <span className="meta-dot" aria-hidden="true" />
                    </>
                  ) : null}
                  {post.published_at ? <time dateTime={post.published_at}>{formatDate(post.published_at)}</time> : null}
                  <span className="meta-dot" aria-hidden="true" />
                  <span>{readingTimeLabel(post.reading_minutes)}</span>
                </div>
              </div>
            </article>
          );
        })}

        {count > 1 ? (
          <>
            <button type="button" className="slider-arrow prev" onClick={() => go(index - 1)} aria-label="Previous featured story">
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button type="button" className="slider-arrow next" onClick={() => go(index + 1)} aria-label="Next featured story">
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </>
        ) : null}
      </div>

      {count > 1 ? (
        <div className="slider-bar">
          <div className="slider-dots" role="tablist" aria-label="Choose featured story">
            {posts.map((post, dotIndex) => (
              <button
                key={post.id}
                type="button"
                role="tab"
                aria-selected={dotIndex === index}
                aria-label={`Show featured story ${dotIndex + 1}: ${post.title}`}
                className={`slider-dot${dotIndex === index ? " active" : ""}`}
                onClick={() => go(dotIndex)}
              />
            ))}
          </div>
          <span className="slider-count" aria-live="polite">
            {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
        </div>
      ) : null}
    </div>
  );
}
