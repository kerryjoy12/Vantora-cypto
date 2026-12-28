import Link from "next/link";
import { formatDate, initials, readingTimeLabel } from "@/lib/content";
import { COIN_TAG_COLORS } from "@/lib/constants";
import type { Post } from "@/lib/types";

export function SponsoredLabel({ name }: { name?: string }) {
  return (
    <span className="sponsored-label" title={name ? `Sponsored by ${name}` : "Sponsored content"}>
      Sponsored{name ? ` · ${name}` : ""}
    </span>
  );
}

export function Kicker({ post, showCategory = true }: { post: Post; showCategory?: boolean }) {
  return (
    <div className="card-kicker">
      {showCategory && post.category ? (
        <Link href={`/${post.category.slug}`} className="category-pill">
          {post.category.name}
        </Link>
      ) : null}
      {post.sponsored ? <SponsoredLabel name={post.sponsor_name} /> : null}
    </div>
  );
}

export function CoinTags({ tags, label = "Coin tags" }: { tags: string[]; label?: string }) {
  if (!tags.length) return null;
  return (
    <ul className="coin-tags" aria-label={label}>
      {tags.map((tag) => (
        <li key={tag}>
          <Link
            href={`/search?q=${encodeURIComponent(tag)}`}
            className="coin-tag"
            style={{ ["--coin" as string]: COIN_TAG_COLORS[tag] ?? "var(--accent)" }}
            title={`More stories about ${tag}`}
          >
            {tag}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function PostMeta({ post, showAuthor = true, showReading = true }: { post: Post; showAuthor?: boolean; showReading?: boolean }) {
  return (
    <div className="meta-row">
      {showAuthor && post.author ? (
        <>
          <Link href={`/author/${post.author.slug}`}>{post.author.name}</Link>
          <span className="meta-dot" aria-hidden="true" />
        </>
      ) : null}
      {post.published_at ? (
        <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
      ) : null}
      {showReading ? (
        <>
          <span className="meta-dot" aria-hidden="true" />
          <span>{readingTimeLabel(post.reading_minutes)}</span>
        </>
      ) : null}
    </div>
  );
}

export function AuthorAvatar({ name, size = 36 }: { name: string; size?: number }) {
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: Math.round(size * 0.34) }} aria-hidden="true">
      {initials(name) || "V"}
    </span>
  );
}

/** Standard story card: image on top, kicker, headline, summary, meta. */
export function ArticleCard({ post, size = "md" }: { post: Post; size?: "sm" | "md" | "lg" }) {
  return (
    <article className={`story-card story-card-${size}`}>
      <Link href={`/article/${post.slug}`} className="card-media" tabIndex={-1} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={post.cover_image_url || "/images/og-vantora.png"} alt="" loading="lazy" />
      </Link>
      <div className="card-body">
        <Kicker post={post} />
        <h3 className="card-title">
          <Link href={`/article/${post.slug}`}>{post.title}</Link>
        </h3>
        {post.summary ? <p className="card-summary">{post.summary}</p> : null}
        <PostMeta post={post} showReading={size !== "sm"} />
        {post.coin_tags.length ? (
          <div className="card-tags">
            <CoinTags tags={post.coin_tags} />
          </div>
        ) : null}
      </div>
    </article>
  );
}

/** Small row: thumbnail, headline, meta. Used in Latest News and rail lists. */
export function LatestRow({ post, showTags = true, showThumb = true }: { post: Post; showTags?: boolean; showThumb?: boolean }) {
  return (
    <article className={`latest-item${showThumb ? "" : " no-thumb"}`}>
      {showThumb ? (
        <Link href={`/article/${post.slug}`} className="latest-thumb" tabIndex={-1} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.cover_image_url || "/images/og-vantora.png"} alt="" loading="lazy" />
        </Link>
      ) : null}
      <div className="latest-body">
        {post.sponsored ? (
          <div className="latest-kicker">
            <SponsoredLabel name={post.sponsor_name} />
          </div>
        ) : null}
        <h3 className="latest-title">
          <Link href={`/article/${post.slug}`}>{post.title}</Link>
        </h3>
        <div className="meta-row latest-meta">
          {post.author ? (
            <>
              <Link href={`/author/${post.author.slug}`}>{post.author.name}</Link>
              <span className="meta-dot" aria-hidden="true" />
            </>
          ) : null}
          {post.published_at ? <time dateTime={post.published_at}>{formatDate(post.published_at)}</time> : null}
        </div>
        {showTags && post.coin_tags.length ? (
          <div className="latest-tags">
            <CoinTags tags={post.coin_tags} />
          </div>
        ) : null}
      </div>
    </article>
  );
}

export function SectionHead({
  title,
  description,
  href,
  linkLabel = "See all",
}: {
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="section-head">
      <div>
        <h2>{title}</h2>
        {description ? <p>{description}</p> : null}
      </div>
      {href ? (
        <Link href={href} className="text-link see-all">
          {linkLabel} <span aria-hidden="true">→</span>
        </Link>
      ) : null}
    </div>
  );
}
