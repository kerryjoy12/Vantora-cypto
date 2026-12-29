import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FeaturedSlider } from "@/components/site/FeaturedSlider";
import { MarketPulse } from "@/components/site/MarketPulse";
import { NewsletterBand } from "@/components/site/NewsletterBand";
import { ArticleCard, LatestRow, SectionHead } from "@/components/site/StoryBits";
import { VideoRail } from "@/components/site/VideoRail";
import { getCategories, getRecentPostViewCounts, getVideos, listPublishedPosts } from "@/lib/data/public";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, siteUrl } from "@/lib/constants";
import type { Post } from "@/lib/types";

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME} — ${SITE_TAGLINE}` },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    url: siteUrl(),
    images: [{ url: "/images/og-vantora.png", width: 1200, height: 630, alt: "VANTORA — Independent crypto news, markets and analysis." }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    images: ["/images/og-vantora.png"],
  },
};

const SECTION_SLUGS = ["news", "markets", "regulation", "defi"] as const;
const SLIDER_LIMIT = 6;

export default async function HomePage() {
  const [allPosts, categories, videos] = await Promise.all([
    listPublishedPosts({ limit: 500 }),
    getCategories(),
    getVideos(),
  ]);

  const newsLatest = allPosts.filter((post) => post.category?.slug === "news").slice(0, SLIDER_LIMIT);
  const sliderPosts = newsLatest.length > 0 ? newsLatest : allPosts.slice(0, SLIDER_LIMIT);
  const sliderIds = new Set(sliderPosts.map((post) => post.id));
  const viewCounts = await getRecentPostViewCounts(3);
  const latest = allPosts.filter((post) => !sliderIds.has(post.id)).slice(0, 9);
  const topStories = allPosts
    .filter((post) => !sliderIds.has(post.id))
    .sort((a, b) => {
      const views = (viewCounts.get(b.id) ?? 0) - (viewCounts.get(a.id) ?? 0);
      if (views !== 0) return views;
      return (b.published_at ?? "").localeCompare(a.published_at ?? "");
    })
    .slice(0, 5);
  const learnGuides = allPosts.filter((post) => post.category?.slug === "learn").slice(0, 8);

  const categoryName = new Map(categories.map((category) => [category.slug, category]));
  const sections = SECTION_SLUGS.map((slug) => ({
    slug,
    category: categoryName.get(slug) ?? null,
    posts: allPosts.filter((post) => post.category?.slug === slug).slice(0, 6),
  })).filter((section) => section.category && section.posts.length > 0);

  return (
    <>
      <div className="container">
        <div className="home-grid">
          {/* Left column: Latest News */}
          <section className="home-col home-col-latest" aria-labelledby="latest-heading">
            <div className="column-head">
              <h2 id="latest-heading">Latest News</h2>
              <Link href="/news" className="text-link">
                See all <span aria-hidden="true">→</span>
              </Link>
            </div>
            {latest.length === 0 ? (
              <div className="empty-state">
                <h3>No stories yet</h3>
                <p>Published posts will appear here.</p>
              </div>
            ) : (
              <div className="latest-list">
                {latest.map((post) => (
                  <LatestRow key={post.id} post={post} />
                ))}
              </div>
            )}
          </section>

          {/* Centre column: Featured slider + Top stories */}
          <section className="home-col home-col-centre" aria-label="Top stories">
            <FeaturedSlider posts={sliderPosts} />

            <div className="top-stories">
              <div className="column-head">
                <h2>Top Stories</h2>
                <Link href="/news" className="text-link">
                  More news <span aria-hidden="true">→</span>
                </Link>
              </div>
              {topStories.length === 0 ? (
                <div className="empty-state">
                  <h3>Nothing else yet</h3>
                  <p>More published stories will appear here.</p>
                </div>
              ) : (
                <ol className="top-list">
                  {topStories.map((post, index) => (
                    <TopStoryRow key={post.id} post={post} index={index} />
                  ))}
                </ol>
              )}
            </div>

            <Suspense fallback={null}>
              <MarketPulse />
            </Suspense>
          </section>

          {/* Right column: Videos */}
          <section className="home-col home-col-videos" aria-labelledby="videos-heading">
            <div className="column-head">
              <h2 id="videos-heading">Videos</h2>
              <Link href="/videos" className="text-link">
                All videos <span aria-hidden="true">→</span>
              </Link>
            </div>
            <Suspense fallback={<div className="empty-state">Loading videos…</div>}>
              <VideoRail videos={videos.slice(0, 11)} compact />
            </Suspense>
          </section>
        </div>
      </div>

      {sections.map((section) => (
        <section className="section-block" key={section.slug} aria-label={section.category!.name}>
          <div className="container">
            <SectionHead
              title={section.category!.name}
              description={section.category!.description}
              href={`/${section.slug}`}
            />
            <div className="card-grid-3">
              {section.posts.map((post) => (
                <ArticleCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        </section>
      ))}

      {learnGuides.length > 0 ? (
        <section className="section-block" aria-label="Learn guides">
          <div className="container">
            <SectionHead
              title="Learn"
              description="Plain-English guides to crypto, blockchains and digital assets."
              href="/learn"
              linkLabel="All guides"
            />
            <div className="card-grid-4">
              {learnGuides.map((post) => (
                <ArticleCard key={post.id} post={post} size="sm" />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <NewsletterBand />
    </>
  );
}

function TopStoryRow({ post, index }: { post: Post; index: number }) {
  return (
    <li className="story-row">
      <span className="story-num" aria-hidden="true">
        {String(index + 1).padStart(2, "0")}
      </span>
      <div className="story-row-body">
        <h3 className="story-row-title">
          <Link href={`/article/${post.slug}`}>{post.title}</Link>
        </h3>
        <div className="meta-row">
          {post.category ? (
            <>
              <Link href={`/${post.category.slug}`}>{post.category.name}</Link>
              <span className="meta-dot" aria-hidden="true" />
            </>
          ) : null}
          {post.author ? <span>{post.author.name}</span> : null}
        </div>
      </div>
      <Link href={`/article/${post.slug}`} className="story-row-thumb" tabIndex={-1} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={post.cover_image_url || "/images/og-vantora.png"} alt="" loading="lazy" />
      </Link>
    </li>
  );
}
