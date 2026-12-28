import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { ArticleCard } from "@/components/site/StoryBits";
import { searchPosts } from "@/lib/data/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Search",
  description: "Search VANTORA stories, guides and coin coverage.",
  robots: { index: false, follow: true },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = (raw ?? "").trim().slice(0, 100);
  const results = query ? await searchPosts(query, 30) : [];

  return (
    <div className="container category-page">
      <header className="page-hero">
        <span className="eyebrow">Search</span>
        <h1>{query ? `Results for “${query}”` : "Search VANTORA"}</h1>
        <p>Find reporting, analysis and guides by headline, topic or coin tag.</p>
      </header>

      <form className="search-form" action="/search" method="get" role="search">
        <label htmlFor="search-page-input" className="sr-only">
          Search stories
        </label>
        <input
          id="search-page-input"
          name="q"
          type="search"
          defaultValue={query}
          placeholder="Try “bitcoin”, “stablecoin rules” or “ETH”"
          autoComplete="off"
        />
        <button type="submit" className="btn btn-primary">
          <Search size={15} aria-hidden="true" /> Search
        </button>
      </form>

      {query ? (
        <p className="search-count" role="status">
          {results.length} {results.length === 1 ? "story" : "stories"} found
        </p>
      ) : null}

      {query && results.length === 0 ? (
        <div className="empty-state">
          <h3>No stories match “{query}”</h3>
          <p>Try a shorter word, a coin symbol such as BTC, or browse the latest news.</p>
          <div style={{ marginTop: 14, display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/news" className="btn btn-ghost btn-sm">
              Browse News
            </Link>
            <Link href="/learn" className="btn btn-ghost btn-sm">
              Browse Learn
            </Link>
          </div>
        </div>
      ) : null}

      {results.length > 0 ? (
        <div className="card-grid-3">
          {results.map((post) => (
            <ArticleCard key={post.id} post={post} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
