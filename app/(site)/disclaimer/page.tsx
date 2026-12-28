import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/site/StaticPage";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: "VANTORA publishes news and education, not financial advice. Read the full disclaimer.",
  alternates: { canonical: "/disclaimer" },
};

export default function DisclaimerPage() {
  return (
    <StaticPage
      eyebrow="Legal"
      title="Disclaimer"
      lede="VANTORA publishes news, analysis and education about crypto assets. This is not financial advice."
    >
      <h2>Not financial advice</h2>
      <p>
        Nothing on this site is a recommendation to buy, sell or hold any coin, token, security or financial product.
        Our journalists write about markets and technology to inform readers. They are not your advisers. Always do your
        own research and speak to a licensed professional before you make a financial decision.
      </p>

      <h2>Prices and data</h2>
      <p>
        Prices, market caps, volumes and charts are supplied by CoinGecko and can be delayed, incomplete or wrong. A
        price shown on VANTORA is not a quote you can trade on. Where the feed fails, we show the last saved prices with
        the time they were updated.
      </p>

      <h2>Risk</h2>
      <p>
        Crypto assets are volatile and can lose most or all of their value. Rules differ by country, and some products
        are not available everywhere. Past performance tells you nothing certain about the future.
      </p>

      <h2>Editorial content and sponsored posts</h2>
      <p>
        Reporting and opinion are separate from advertising. Sponsored posts are paid for and labelled as Sponsored on
        cards, in the homepage slider and at the top of the article.
      </p>

      <h2>External content</h2>
      <p>
        We link to other sites and embed videos from YouTube. We do not control that content and do not endorse products
        or services mentioned there.
      </p>

      <h2>Questions</h2>
      <p>
        If something on VANTORA looks wrong, tell us through the <Link href="/contact">contact page</Link>. See also our{" "}
        <Link href="/terms">terms of use</Link> and <Link href="/privacy">privacy policy</Link>.
      </p>
    </StaticPage>
  );
}
