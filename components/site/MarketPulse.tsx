import Link from "next/link";
import { getMarketSnapshot } from "@/lib/markets";
import { changeDirection, formatPercent, formatUpdatedLabel, formatUsd } from "@/lib/markets-format";

/** Compact live-price panel for the homepage centre column. Hidden when no real data is available. */
export async function MarketPulse() {
  const snapshot = await getMarketSnapshot();
  if (!snapshot.available || snapshot.coins.length === 0) return null;
  const top = snapshot.coins.slice(0, 5);

  return (
    <section className="pulse-panel" aria-labelledby="pulse-heading">
      <div className="column-head">
        <h2 id="pulse-heading">Market Pulse</h2>
        <Link href="/prices" className="text-link">
          All prices <span aria-hidden="true">→</span>
        </Link>
      </div>
      <div className="pulse-grid">
        {top.map((coin) => (
          <Link key={coin.id} href={`/prices/${coin.id}`} className="pulse-item">
            <span className="pulse-symbol">{coin.symbol}</span>
            <span className="pulse-price">{formatUsd(coin.price)}</span>
            <span className={`pulse-change change ${changeDirection(coin.change24h)}`}>{formatPercent(coin.change24h)}</span>
          </Link>
        ))}
      </div>
      <p className="pulse-note">
        Data: CoinGecko · {snapshot.stale ? "Last prices" : "Live"} · Updated {formatUpdatedLabel(snapshot.fetchedAt)}
      </p>
    </section>
  );
}
