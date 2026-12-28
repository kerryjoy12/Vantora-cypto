import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { CoinChart } from "@/components/site/CoinChart";
import { SITE_NAME, siteUrl } from "@/lib/constants";
import { coinById, MARKET_COINS, getMarketSnapshot } from "@/lib/markets";
import {
  changeDirection,
  formatCompactUsd,
  formatPercent,
  formatUpdatedLabel,
  formatUsd,
} from "@/lib/markets-format";

export const dynamic = "force-dynamic";

interface CoinParams {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: CoinParams): Promise<Metadata> {
  const { id } = await params;
  const coin = coinById(id);
  if (!coin) return { title: "Coin not found", robots: { index: false, follow: false } };
  const title = `${coin.name} (${coin.symbol}) price and chart`;
  const description = `Live ${coin.name} price in US dollars, 24-hour change, market cap, volume and a price chart from 24 hours to one year. Data from CoinGecko.`;
  return {
    title,
    description,
    alternates: { canonical: `/prices/${coin.id}` },
    openGraph: {
      type: "website",
      title: `${title} | ${SITE_NAME}`,
      description,
      url: `${siteUrl()}/prices/${coin.id}`,
      images: [{ url: "/images/og-vantora.png", width: 1200, height: 630, alt: `${coin.name} price on ${SITE_NAME}` }],
    },
    twitter: { card: "summary_large_image", title: `${title} | ${SITE_NAME}`, description, images: ["/images/og-vantora.png"] },
  };
}

export default async function CoinPage({ params }: CoinParams) {
  const { id } = await params;
  const coin = coinById(id);
  if (!coin) notFound();

  const snapshot = await getMarketSnapshot();
  const live = snapshot.coins.find((item) => item.id === coin.id) ?? null;
  const dir24 = changeDirection(live?.change24h);
  const dir7 = changeDirection(live?.change7d);
  const others = MARKET_COINS.filter((item) => item.id !== coin.id).slice(0, 9);

  return (
    <div className="container coin-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/prices">Prices</Link>
        <span aria-hidden="true">/</span>
        <span className="breadcrumb-current" aria-current="page">
          {coin.name}
        </span>
      </nav>

      <header className="coin-hero">
        {live?.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={live.image} alt="" width={48} height={48} className="coin-logo" />
        ) : null}
        <div>
          <span className="eyebrow">Live price</span>
          <h1>
            {coin.name} <span className="coin-hero-symbol">{coin.symbol}</span>
          </h1>
          {live ? (
            <div className="coin-price-row">
              <span className="coin-big-price">{formatUsd(live.price)}</span>
              <span className={`coin-big-change change ${dir24}`}>{formatPercent(live.change24h)} (24h)</span>
            </div>
          ) : null}
        </div>
      </header>

      {!snapshot.available || !live ? (
        <div className="alert alert-error" role="alert" style={{ marginBottom: 18 }}>
          Live prices for {coin.name} are unavailable right now. CoinGecko did not answer. The chart below may still
          load if the chart service answers.
        </div>
      ) : (
        <div className="coin-stats">
          <div className="stat-tile">
            <span className="stat-label">Market cap</span>
            <span className="stat-value">{formatCompactUsd(live.marketCap)}</span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">Volume (24h)</span>
            <span className="stat-value">{formatCompactUsd(live.volume24h)}</span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">7-day change</span>
            <span className={`stat-value change ${dir7}`}>{formatPercent(live.change7d)}</span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">24h range</span>
            <span className="stat-value stat-value-small">
              {formatUsd(live.low24h)} – {formatUsd(live.high24h)}
            </span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">Updated</span>
            <span className="stat-value stat-value-small">
              {formatUpdatedLabel(snapshot.fetchedAt)}
              {snapshot.stale ? " (saved)" : ""}
            </span>
          </div>
          <div className="stat-tile">
            <span className="stat-label">Data source</span>
            <span className="stat-value stat-value-small">
              <a href="https://www.coingecko.com/" target="_blank" rel="noopener noreferrer" className="text-link">
                CoinGecko <ExternalLink size={11} aria-hidden="true" />
              </a>
            </span>
          </div>
        </div>
      )}

      <CoinChart coinId={coin.id} initialDays={7} />

      <section className="coin-other" aria-label="Other coins">
        <h2 className="rail-title">Other coins</h2>
        <div className="coin-chips">
          {others.map((other) => (
            <Link key={other.id} href={`/prices/${other.id}`} className="coin-chip">
              <strong>{other.symbol}</strong> {other.name}
            </Link>
          ))}
        </div>
        <p style={{ marginTop: 16 }}>
          <Link href="/prices" className="text-link">
            <ArrowLeft size={13} aria-hidden="true" /> Back to all prices
          </Link>
        </p>
      </section>

      <p className="prices-footnote">
        Prices and charts are provided by CoinGecko for information only. They are not trading quotes and not financial
        advice.
      </p>
    </div>
  );
}
