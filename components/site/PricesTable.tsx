"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpDown, Search } from "lucide-react";
import { Sparkline } from "@/components/site/Sparkline";
import { changeDirection, formatCompactUsd, formatPercent, formatUsd } from "@/lib/markets-format";
import type { MarketCoin } from "@/lib/markets";

type SortKey = "marketCap" | "price" | "change24h" | "change7d" | "volume24h" | "name";
type SortDir = "asc" | "desc";

const COLUMNS: { key: SortKey; label: string; numeric: boolean }[] = [
  { key: "name", label: "Coin", numeric: false },
  { key: "price", label: "Price", numeric: true },
  { key: "change24h", label: "24h", numeric: true },
  { key: "change7d", label: "7d", numeric: true },
  { key: "marketCap", label: "Market cap", numeric: true },
  { key: "volume24h", label: "Volume (24h)", numeric: true },
];

const DEFAULT_DIR: Record<SortKey, SortDir> = {
  marketCap: "desc",
  price: "desc",
  change24h: "desc",
  change7d: "desc",
  volume24h: "desc",
  name: "asc",
};

function sortValue(coin: MarketCoin, key: SortKey): number | string {
  switch (key) {
    case "name":
      return coin.symbol;
    case "price":
      return coin.price;
    case "change24h":
      return coin.change24h ?? Number.NEGATIVE_INFINITY;
    case "change7d":
      return coin.change7d ?? Number.NEGATIVE_INFINITY;
    case "marketCap":
      return coin.marketCap ?? Number.NEGATIVE_INFINITY;
    case "volume24h":
      return coin.volume24h ?? Number.NEGATIVE_INFINITY;
  }
}

export function PricesTable({ coins }: { coins: MarketCoin[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("marketCap");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [filter, setFilter] = useState("");

  const rows = useMemo(() => {
    const needle = filter.trim().toLowerCase();
    const filtered = needle
      ? coins.filter((coin) => coin.name.toLowerCase().includes(needle) || coin.symbol.toLowerCase().includes(needle))
      : coins;
    const sorted = [...filtered].sort((a, b) => {
      const av = sortValue(a, sortKey);
      const bv = sortValue(b, sortKey);
      let result: number;
      if (typeof av === "string" && typeof bv === "string") result = av.localeCompare(bv);
      else result = (av as number) - (bv as number);
      return sortDir === "asc" ? result : -result;
    });
    return sorted;
  }, [coins, filter, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((dir) => (dir === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(DEFAULT_DIR[key]);
    }
  }

  return (
    <>
      <div className="prices-toolbar">
        <label className="filter-box" htmlFor="prices-filter">
          <Search size={15} aria-hidden="true" />
          <span className="sr-only">Filter coins</span>
          <input
            id="prices-filter"
            type="search"
            placeholder="Filter by name or symbol"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            autoComplete="off"
          />
        </label>
        <span className="prices-count" aria-live="polite">
          {rows.length} of {coins.length} coins · click a column heading to sort
        </span>
      </div>

      <div className="prices-table-wrap">
        <table className="prices-table">
          <caption className="sr-only">Live crypto prices in US dollars from CoinGecko, with 24h and 7d changes</caption>
          <thead>
            <tr>
              {COLUMNS.map((column) => {
                const active = sortKey === column.key;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    className={column.numeric ? "num" : undefined}
                    aria-sort={active ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                  >
                    <button type="button" className={active ? "sort-btn active" : "sort-btn"} onClick={() => toggleSort(column.key)}>
                      {column.label}
                      {active ? (
                        sortDir === "asc" ? (
                          <ArrowUp size={12} aria-hidden="true" />
                        ) : (
                          <ArrowDown size={12} aria-hidden="true" />
                        )
                      ) : (
                        <ArrowUpDown size={12} aria-hidden="true" />
                      )}
                    </button>
                  </th>
                );
              })}
              <th scope="col" className="num">
                Last 7 days
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="prices-empty">
                  No coin matches “{filter}”.
                </td>
              </tr>
            ) : (
              rows.map((coin) => {
                const dir24 = changeDirection(coin.change24h);
                const dir7 = changeDirection(coin.change7d);
                return (
                  <tr key={coin.id}>
                    <th scope="row" className="coin-cell-cell">
                      <Link href={`/prices/${coin.id}`} className="coin-cell">
                        {coin.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={coin.image} alt="" width={26} height={26} className="coin-icon" loading="lazy" />
                        ) : (
                          <span className="coin-icon coin-icon-fallback" aria-hidden="true">
                            {coin.symbol.slice(0, 1)}
                          </span>
                        )}
                        <span className="coin-text">
                          <span className="coin-symbol">{coin.name}</span>
                          <span className="coin-name">{coin.symbol}</span>
                        </span>
                      </Link>
                    </th>
                    <td className="num price-strong">{formatUsd(coin.price)}</td>
                    <td className={`num change ${dir24}`}>{formatPercent(coin.change24h)}</td>
                    <td className={`num change ${dir7}`}>{formatPercent(coin.change7d)}</td>
                    <td className="num">{formatCompactUsd(coin.marketCap)}</td>
                    <td className="num">{formatCompactUsd(coin.volume24h)}</td>
                    <td className="num spark-cell">
                      <Sparkline values={coin.sparkline} direction={dir7} />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
