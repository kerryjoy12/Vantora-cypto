import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleCard, AuthorAvatar } from "@/components/site/StoryBits";
import { SITE_NAME } from "@/lib/constants";
import { getAuthorBySlug, listPublishedPosts } from "@/lib/data/public";

export const dynamic = "force-dynamic";

interface AuthorParams {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: AuthorParams): Promise<Metadata> {
  const { slug } = await params;
  const author = await getAuthorBySlug(slug).catch(() => null);
  if (!author) return { title: "Author not found", robots: { index: false, follow: false } };
  const description = author.bio || `Stories by ${author.name} for ${SITE_NAME}.`;
  return {
    title: `${author.name}${author.role_title ? ` — ${author.role_title}` : ""}`,
    description,
    alternates: { canonical: `/author/${author.slug}` },
    openGraph: { type: "profile", title: `${author.name} | ${SITE_NAME}`, description, url: `/author/${author.slug}`, images: [{ url: "/images/og-vantora.png", width: 1200, height: 630, alt: author.name }] },
    twitter: { card: "summary_large_image", title: `${author.name} | ${SITE_NAME}`, description, images: ["/images/og-vantora.png"] },
  };
}

export default async function AuthorPage({ params }: AuthorParams) {
  const { slug } = await params;
  const author = await getAuthorBySlug(slug);
  if (!author) notFound();

  const posts = await listPublishedPosts({ authorId: author.id, limit: 30 });

  return (
    <div className="container category-page">
      <header className="page-hero author-hero">
        <AuthorAvatar name={author.name} size={76} />
        <div>
          <span className="eyebrow">Author</span>
          <h1>{author.name}</h1>
          {author.role_title ? <p className="author-role">{author.role_title}</p> : null}
          {author.bio ? <p>{author.bio}</p> : null}
          <p className="author-count">
            {posts.length} published {posts.length === 1 ? "story" : "stories"}
          </p>
        </div>
      </header>

      {posts.length === 0 ? (
        <div className="empty-state">
          <h3>No published stories yet</h3>
          <p>Stories by {author.name} will appear here.</p>
        </div>
      ) : (
        <div className="card-grid-3">
          {posts.map((post) => (
            <ArticleCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
