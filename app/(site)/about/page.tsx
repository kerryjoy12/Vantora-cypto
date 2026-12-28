import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/site/StaticPage";
import { AuthorAvatar } from "@/components/site/StoryBits";
import { SITE_NAME } from "@/lib/constants";
import { getAuthors } from "@/lib/data/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About VANTORA",
  description: "VANTORA is an independent crypto newsroom covering markets, regulation, DeFi and digital assets with clear reporting and plain-English guides.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const authors = await getAuthors().catch(() => []);

  return (
    <StaticPage
      eyebrow="About"
      title="Crypto news, without the noise."
      lede={`${SITE_NAME} is an independent newsroom for readers who want to understand crypto assets, not just watch the price.`}
    >
      <h2>What we cover</h2>
      <p>
        We report on the companies, markets and rules that shape digital assets. Our desks are organised around the
        questions readers ask most: what happened, why it matters and what comes next. That is why you will find
        reporting on markets and regulation next to explainers that start from the basics.
      </p>
      <p>
        Every story is written for a reader who is intelligent but busy. We avoid hype, we separate fact from opinion,
        and we label sponsored content clearly.
      </p>

      <h2>How we work</h2>
      <ul>
        <li><strong>Plain language first.</strong> If a term needs explaining, we explain it.</li>
        <li><strong>Clear labels.</strong> Sponsored posts carry a visible Sponsored label on cards, in the slider and at the top of the article.</li>
        <li><strong>Useful market data.</strong> Prices come from CoinGecko and are shown with the time they were updated. We never invent prices.</li>
        <li><strong>Corrections.</strong> When we get something wrong, we fix it and tell readers.</li>
      </ul>

      <h2>What we are not</h2>
      <p>
        VANTORA does not give financial, investment, legal or tax advice. We do not manage money, sell tokens or run a
        trading desk. Read our <Link href="/disclaimer">disclaimer</Link> for the full picture.
      </p>

      {authors.length > 0 ? (
        <>
          <h2>The newsroom</h2>
          <div className="team-grid">
            {authors.map((author) => (
              <div className="team-card" key={author.id}>
                <AuthorAvatar name={author.name} size={46} />
                <div>
                  <h3>
                    <Link href={`/author/${author.slug}`}>{author.name}</Link>
                  </h3>
                  <span className="author-box-role">{author.role_title || "Contributor"}</span>
                  {author.bio ? <p>{author.bio}</p> : null}
                </div>
              </div>
            ))}
          </div>
        </>
      ) : null}

      <h2>Get in touch</h2>
      <p>
        Tips, corrections and feedback are welcome. Visit the <Link href="/contact">contact page</Link> to reach the
        newsroom.
      </p>
    </StaticPage>
  );
}
