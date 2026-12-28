"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { formatPercent, formatUpdatedLabel, formatUsd } from "@/lib/markets-format";
import type { MarketSnapshot } from "@/lib/markets";

const REFRESH_MS = 60_000;
const FLASH_MS = 1_600;

export function TickerClient({ initial }: { initial: MarketSnapshot }) {
  const [snapshot, setSnapshot] = useState<MarketSnapshot>(initial);
  const [flashes, setFlashes] = useState<Record<string, "up" | "down">>({});
  const snapshotRef = useRef<MarketSnapshot>(initial);
  const timersRef = useRef<Record<string, number>>({});

  const apply = useCallback((next: MarketSnapshot) => {
    if (!next.available || next.coins.length === 0) {
      // Never drop back to made-up numbers. Keep the last good prices.
      setSnapshot((current) => (current.available ? { ...current, stale: true } : next));
      return;
    }
    const previous = snapshotRef.current;
    const previousPrices = new Map(previous.coins.map((coin) => [coin.id, coin.price]));
    const changed: Record<string, "up" | "down"> = {};
    for (const coin of next.coins) {
      const before = previousPrices.get(coin.id);
      if (before != null && coin.price !== before) changed[coin.id] = coin.price > before ? "up" : "down";
    }
    snapshotRef.current = next;
    setSnapshot(next);

    const changedIds = Object.keys(changed);
    if (changedIds.length === 0) return;
    setFlashes((current) => ({ ...current, ...changed }));
    for (const id of changedIds) {
      window.clearTimeout(timersRef.current[id]);
      timersRef.current[id] = window.setTimeout(() => {
        setFlashes((current) => {
          const copy = { ...current };
          delete copy[id];
          return copy;
        });
      }, FLASH_MS);
    }
  }, []);

  useEffect(() => {
    let stopped = false;

    async function refresh() {
      try {
        const response = await fetch("/api/markets", { cache: "no-store" });
        if (!response.ok) throw new Error(`Status ${response.status}`);
        const data = (await response.json()) as MarketSnapshot;
        if (!stopped) apply(data);
      } catch {
        if (!stopped) setSnapshot((current) => ({ ...current, stale: true }));
      }
    }

    const interval = window.setInterval(refresh, REFRESH_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onVisible);

    const timers = timersRef.current;
    return () => {
      stopped = true;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
      for (const timer of Object.values(timers)) window.clearTimeout(timer);
    };
  }, [apply]);

  const coins = snapshot.coins;

  if (!snapshot.available || coins.length === 0) {
    return (
      <div className="ticker-shell" role="region" aria-label="Live crypto prices">
        <div className="ticker-unavailable">
          Live prices are unavailable right now. CoinGecko did not answer. The ticker will try again shortly.
        </div>
        <div className="ticker-meta">
          <span>Data: CoinGecko</span>
        </div>
      </div>
    );
  }

  function renderGroup(hidden: boolean) {
    return (
      <div className="ticker-group" aria-hidden={hidden ? "true" : undefined}>
        {coins.map((coin) => {
          const flash = flashes[coin.id];
          const dir = coin.change24h == null ? "flat" : coin.change24h >= 0 ? "up" : "down";
          return (
            <div key={coin.id} className={`ticker-item${flash ? ` flash-${flash}` : ""}`}>
              <Link
                href={`/prices/${coin.id}`}
                className="ticker-link"
                aria-label={`${coin.name} price and chart`}
                tabIndex={hidden ? -1 : undefined}
              >
                <span className="ticker-symbol">{coin.symbol}</span>
                <span className="ticker-price">{formatUsd(coin.price)}</span>
                <span className={`ticker-change ${dir}`}>{formatPercent(coin.change24h)}</span>
              </Link>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="ticker-shell" role="region" aria-label="Live crypto prices">
      <div className="ticker-viewport">
        <div className="ticker-track">
          {renderGroup(false)}
          {renderGroup(true)}
        </div>
      </div>
      <div className="ticker-meta">
        {snapshot.stale ? <span className="stale-dot" aria-hidden="true" /> : null}
        <span>
          {snapshot.stale ? "Last prices" : "Live"} · Updated {formatUpdatedLabel(snapshot.fetchedAt)}
        </span>
        <span aria-hidden="true">·</span>
        <a href="https://www.coingecko.com/" target="_blank" rel="noopener noreferrer">
          Data: CoinGecko
        </a>
      </div>
    </div>
  );
}
