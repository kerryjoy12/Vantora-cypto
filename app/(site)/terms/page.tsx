import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/site/StaticPage";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "The terms that apply when you use VANTORA.",
  alternates: { canonical: "/terms" },
};

const UPDATED = "December 2026";

export default function TermsPage() {
  return (
    <StaticPage
      eyebrow="Legal"
      title="Terms of use"
      lede={`These terms apply when you use VANTORA. By using the site, you agree to them. Last updated: ${UPDATED}.`}
    >
      <h2>Our content</h2>
      <p>
        VANTORA articles, guides, images, videos and page design are protected by copyright. You may quote short
        excerpts with clear credit and a link to the original story. You may not copy whole articles, sell our content
        or use it to train commercial models without written permission.
      </p>

      <h2>Acceptable use</h2>
      <ul>
        <li>Use the site lawfully and do not try to disrupt or overload it.</li>
        <li>Do not try to access admin areas without permission.</li>
        <li>Do not use automated scraping that places a heavy load on the site.</li>
        <li>Do not misuse the newsletter signup, for example by subscribing other people without their consent.</li>
      </ul>

      <h2>Market data</h2>
      <p>
        Prices and charts come from CoinGecko and are shown for information only. They can be delayed or incomplete and
        are not trading quotes. CoinGecko&apos;s own terms apply to the underlying data.
      </p>

      <h2>No advice</h2>
      <p>
        Nothing on VANTORA is financial, investment, legal or tax advice. Read the full <Link href="/disclaimer">disclaimer</Link>.
      </p>

      <h2>Third-party links and embeds</h2>
      <p>
        Stories may link to other websites or embed videos from YouTube. We do not control those services and are not
        responsible for their content, availability or privacy practices.
      </p>

      <h2>Sponsored content</h2>
      <p>
        Sponsored posts are paid for by a sponsor and are labelled clearly as Sponsored. Sponsors do not get to change
        reporting outside their own labelled posts.
      </p>

      <h2>Liability and changes</h2>
      <p>
        The site is provided “as is”. To the extent the law allows, VANTORA is not liable for losses that come from
        using the site or relying on its content. We may update these terms from time to time and will change the date
        at the top of this page.
      </p>
    </StaticPage>
  );
}
