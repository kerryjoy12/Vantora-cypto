import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleView } from "@/components/site/ArticleView";
import { SITE_NAME, siteUrl } from "@/lib/constants";
import { getPostBySlug, getRelatedPosts, listPublishedPosts, recordPostView } from "@/lib/data/public";

export const dynamic = "force-dynamic";

interface ArticleParams {
  params: Promise<{ slug: string }>;
}

function absoluteImage(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  return `${siteUrl()}${url.startsWith("/") ? "" : "/"}${url}`;
}

export async function generateMetadata({ params }: ArticleParams): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug).catch(() => null);
  if (!post) return { title: "Story not found", robots: { index: false, follow: false } };

  const title = post.seo_title || post.title;
  const description = post.seo_description || post.summary;
  const image = absoluteImage(post.cover_image_url || "/images/og-vantora.png");
  const url = `${siteUrl()}/article/${post.slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    authors: post.author ? [{ name: post.author.name, url: `${siteUrl()}/author/${post.author.slug}` }] : undefined,
    openGraph: {
      type: "article",
      url,
      title,
      description,
      siteName: SITE_NAME,
      publishedTime: post.published_at ?? undefined,
      modifiedTime: post.updated_at,
      section: post.category?.name,
      tags: post.coin_tags,
      authors: post.author ? [post.author.name] : undefined,
      images: [{ url: image, width: 1200, height: 630, alt: post.cover_image_alt || post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function ArticlePage({ params }: ArticleParams) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();
  void recordPostView(post.id);

  const [related, recent] = await Promise.all([
    getRelatedPosts(post, 3),
    listPublishedPosts({ limit: 6, excludeIds: [post.id] }),
  ]);

  const articleUrl = `${siteUrl()}/article/${post.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: post.title,
    description: post.seo_description || post.summary,
    image: [absoluteImage(post.cover_image_url || "/images/og-vantora.png")],
    datePublished: post.published_at,
    dateModified: post.updated_at,
    mainEntityOfPage: { "@type": "WebPage", "@id": articleUrl },
    articleSection: post.category?.name,
    keywords: post.coin_tags.join(", "),
    author: post.author
      ? { "@type": "Person", name: post.author.name, url: `${siteUrl()}/author/${post.author.slug}` }
      : { "@type": "Organization", name: SITE_NAME },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: siteUrl(),
      logo: { "@type": "ImageObject", url: `${siteUrl()}/images/og-vantora.png` },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        // JSON is generated from our own data; escape "<" so it cannot close the tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ArticleView post={post} related={related} latest={recent} />
    </>
  );
}
