import { getMarketSnapshot } from "@/lib/markets";
import { TickerClient } from "@/components/site/TickerClient";

/** Server wrapper: loads prices on the server and passes them to the ticker strip. */
export async function PriceTicker() {
  const snapshot = await getMarketSnapshot();
  return <TickerClient initial={snapshot} />;
}

export function TickerFallback() {
  return (
    <div className="ticker-shell" role="region" aria-label="Live crypto prices" aria-busy="true">
      <div className="ticker-unavailable">Loading live prices from CoinGecko…</div>
      <div className="ticker-meta">
        <span>Data: CoinGecko</span>
      </div>
    </div>
  );
}
