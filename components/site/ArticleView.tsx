import Link from "next/link";
import { siteUrl } from "@/lib/constants";
import { formatDate, readingTimeLabel, youtubeEmbedUrl, youtubeIdFromInput } from "@/lib/content";
import type { Post } from "@/lib/types";
import { ArticleCard, AuthorAvatar, CoinTags, Kicker, LatestRow, SectionHead, SponsoredLabel } from "@/components/site/StoryBits";
import { ShareButtons } from "@/components/site/ShareButtons";

interface ArticleViewProps {
  post: Post;
  related?: Post[];
  latest?: Post[];
  preview?: boolean;
}

export function ArticleView({ post, related = [], latest = [], preview = false }: ArticleViewProps) {
  const videoId = youtubeIdFromInput(post.video_url);
  const articleUrl = `${siteUrl()}/article/${post.slug}`;

  return (
    <div className="container article-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        {post.category ? (
          <>
            <Link href={`/${post.category.slug}`}>{post.category.name}</Link>
            <span aria-hidden="true">/</span>
          </>
        ) : null}
        <span className="breadcrumb-current" aria-current="page">
          {post.title}
        </span>
      </nav>

      <div className="article-layout">
        <article className="article-main">
          <div className="article-kicker">
            <Kicker post={post} showCategory={false} />
            {post.category ? (
              <Link href={`/${post.category.slug}`} className="category-pill">
                {post.category.name}
              </Link>
            ) : null}
          </div>

          <h1 className="article-title">{post.title}</h1>
          {post.summary ? <p className="article-lede">{post.summary}</p> : null}

          <div className="article-meta">
            {post.author ? (
              <div className="byline">
                <AuthorAvatar name={post.author.name} size={40} />
                <div className="byline-text">
                  <Link href={`/author/${post.author.slug}`}>
                    <strong>{post.author.name}</strong>
                  </Link>
                  <span>{post.author.role_title || "VANTORA"}</span>
                </div>
              </div>
            ) : null}
            <div className="article-meta-right">
              {post.published_at ? <time dateTime={post.published_at}>{formatDate(post.published_at)}</time> : <span>Draft</span>}
              <span className="meta-dot" aria-hidden="true" />
              <span>{readingTimeLabel(post.reading_minutes)}</span>
            </div>
          </div>

          {post.cover_image_url ? (
            <figure className="article-cover">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.cover_image_url} alt={post.cover_image_alt || post.title} />
              {post.cover_image_alt ? <figcaption className="article-caption">{post.cover_image_alt}</figcaption> : null}
            </figure>
          ) : null}

          {post.sponsored ? (
            <div className="alert alert-info sponsored-note" role="note">
              <span>
                <SponsoredLabel name={post.sponsor_name} />{" "}
                {post.sponsor_name
                  ? `This article was paid for by ${post.sponsor_name}.`
                  : "This article was paid for by a sponsor."}{" "}
                VANTORA editors checked it for accuracy and clarity before publication.
              </span>
            </div>
          ) : null}

          {videoId ? (
            <div className="article-video">
              <iframe
                src={youtubeEmbedUrl(videoId)}
                title={`Video: ${post.title}`}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          ) : null}

          <div className="prose" dangerouslySetInnerHTML={{ __html: post.body_html }} />

          {post.coin_tags.length ? (
            <div className="article-tags">
              <span className="article-tags-label">Coins in this story</span>
              <CoinTags tags={post.coin_tags} label="Coin tags" />
            </div>
          ) : null}

          <ShareButtons url={articleUrl} title={post.title} />

          {post.author ? (
            <section className="author-box" aria-label="About the author">
              <AuthorAvatar name={post.author.name} size={52} />
              <div>
                <span className="author-box-role">{post.author.role_title || "VANTORA contributor"}</span>
                <h2>
                  <Link href={`/author/${post.author.slug}`}>{post.author.name}</Link>
                </h2>
                {post.author.bio ? <p>{post.author.bio}</p> : null}
                <Link href={`/author/${post.author.slug}`} className="text-link">
                  More stories by {post.author.name.split(" ")[0]} <span aria-hidden="true">→</span>
                </Link>
              </div>
            </section>
          ) : null}
        </article>

        <aside className="article-rail" aria-label="More stories">
          {latest.length > 0 ? (
            <section className="rail-block">
              <h2 className="rail-title">Latest news</h2>
              <div className="rail-list">
                {latest.map((item) => (
                  <LatestRow key={item.id} post={item} showTags={false} showThumb={false} />
                ))}
              </div>
              <Link href="/news" className="text-link">
                See all news <span aria-hidden="true">→</span>
              </Link>
            </section>
          ) : null}
          <section className="rail-block rail-prices">
            <h2 className="rail-title">Live markets</h2>
            <p className="rail-note">Track prices, 24-hour moves and 7-day charts for the ten largest coins.</p>
            <Link href="/prices" className="btn btn-ghost btn-sm">
              Open the prices page
            </Link>
          </section>
        </aside>
      </div>

      {!preview && related.length > 0 ? (
        <section className="section-block related" aria-label="Related stories">
          <SectionHead title="Related stories" description="More reporting on the same themes." href={post.category ? `/${post.category.slug}` : "/news"} linkLabel="More in this section" />
          <div className="card-grid-3">
            {related.map((item) => (
              <ArticleCard key={item.id} post={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
