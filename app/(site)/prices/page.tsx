import type { Metadata } from "next";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { PricesTable } from "@/components/site/PricesTable";
import { SITE_NAME, siteUrl } from "@/lib/constants";
import { getMarketSnapshot } from "@/lib/markets";
import { formatUpdatedLabel } from "@/lib/markets-format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Crypto prices — live BTC, ETH, SOL, XRP and more",
  description:
    "Live crypto prices in US dollars: Bitcoin, Ethereum, Solana, XRP, BNB, Dogecoin, Cardano, Chainlink, Bitcoin Cash and Litecoin. Sort by market cap, volume and 24h change, with 7-day charts.",
  alternates: { canonical: "/prices" },
  openGraph: {
    type: "website",
    title: `Crypto prices | ${SITE_NAME}`,
    description: "Live prices, 24h changes, market caps, volume and 7-day charts for ten major coins. Data from CoinGecko.",
    url: `${siteUrl()}/prices`,
    images: [{ url: "/images/og-vantora.png", width: 1200, height: 630, alt: `${SITE_NAME} crypto prices` }],
  },
  twitter: { card: "summary_large_image", title: `Crypto prices | ${SITE_NAME}`, description: "Live prices, 24h moves and 7-day charts. Data from CoinGecko.", images: ["/images/og-vantora.png"] },
};

export default async function PricesPage() {
  const snapshot = await getMarketSnapshot();

  return (
    <div className="container prices-page">
      <header className="page-hero">
        <span className="eyebrow">Live markets</span>
        <h1>Crypto prices</h1>
        <p>
          Live US dollar prices for ten major coins. Sort the table by any column. Select a coin to open a larger chart
          with 24-hour, 7-day, 30-day, 90-day and 1-year views.
        </p>
      </header>

      {!snapshot.available || snapshot.coins.length === 0 ? (
        <div className="empty-state" role="alert">
          <h3>Prices are unavailable right now</h3>
          <p>
            CoinGecko did not answer and there are no saved prices yet. VANTORA does not show estimated prices. Try
            again in a minute.
          </p>
          <div style={{ marginTop: 14 }}>
            <Link href="/prices" className="btn btn-ghost btn-sm">
              <RefreshCw size={13} aria-hidden="true" /> Refresh prices
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="prices-meta">
            <span className="prices-status">
              {snapshot.stale ? <span className="stale-dot" aria-hidden="true" /> : null}
              {snapshot.stale ? "Showing the last saved prices" : "Live prices"} · Updated{" "}
              {formatUpdatedLabel(snapshot.fetchedAt)}
            </span>
            <span>
              Data source:{" "}
              <a href="https://www.coingecko.com/" target="_blank" rel="noopener noreferrer" className="text-link">
                CoinGecko
              </a>
            </span>
          </div>
          <PricesTable coins={snapshot.coins} />
          <p className="prices-footnote">
            Prices refresh about every 60 seconds. If the data feed stops, the last saved prices stay on screen with the
            time they were updated. Quotes are for information only and are not trading prices. Nothing here is
            financial advice.
          </p>
        </>
      )}
    </div>
  );
}
