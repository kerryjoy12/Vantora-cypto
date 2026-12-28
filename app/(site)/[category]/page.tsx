import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard, LatestRow } from "@/components/site/StoryBits";
import { getCategoryBySlug, listPublishedPosts } from "@/lib/data/public";
import { SITE_NAME, siteUrl } from "@/lib/constants";

export const dynamic = "force-dynamic";

interface CategoryParams {
  params: Promise<{ category: string }>;
}

export async function generateMetadata({ params }: CategoryParams): Promise<Metadata> {
  const { category: slug } = await params;
  const category = await getCategoryBySlug(slug).catch(() => null);
  if (!category) return { title: "Section not found", robots: { index: false, follow: false } };
  const description = category.description || `The latest ${category.name} news and analysis from ${SITE_NAME}.`;
  return {
    title: `${category.name} news and analysis`,
    description,
    alternates: { canonical: `/${category.slug}` },
    openGraph: {
      type: "website",
      title: `${category.name} | ${SITE_NAME}`,
      description,
      url: `${siteUrl()}/${category.slug}`,
      images: [{ url: "/images/og-vantora.png", width: 1200, height: 630, alt: `${SITE_NAME} — ${category.name}` }],
    },
    twitter: { card: "summary_large_image", title: `${category.name} | ${SITE_NAME}`, description, images: ["/images/og-vantora.png"] },
  };
}

export default async function CategoryPage({ params }: CategoryParams) {
  const { category: slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const posts = await listPublishedPosts({ categoryId: category.id, limit: 30 });
  const [lead, ...rest] = posts;

  return (
    <div className="container category-page">
      <header className="page-hero">
        <span className="eyebrow">Section</span>
        <h1>{category.name}</h1>
        {category.description ? <p>{category.description}</p> : null}
      </header>

      {posts.length === 0 ? (
        <div className="empty-state">
          <h3>No stories in {category.name} yet</h3>
          <p>New reporting will appear here as soon as it is published.</p>
          <div style={{ marginTop: 14 }}>
            <Link href="/" className="btn btn-ghost btn-sm">
              Back to the homepage
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="category-lead">
            <ArticleCard post={lead!} size="lg" />
            <div className="category-lead-list">
              {rest.slice(0, 3).map((post) => (
                <LatestRow key={post.id} post={post} />
              ))}
            </div>
          </div>
          {rest.length > 3 ? (
            <div className="card-grid-3 category-more">
              {rest.slice(3).map((post) => (
                <ArticleCard key={post.id} post={post} />
              ))}
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
