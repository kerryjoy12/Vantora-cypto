import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * CoinGecko market data, fetched on the server only.
 *
 * The API key stays private: it is read from process.env.COINGECKO_API_KEY and
 * is only ever sent in a server-side request header. The browser talks to
 * /api/markets instead.
 *
 * Cache rules:
 *  - Prices refresh about every 60 seconds.
 *  - If CoinGecko fails, the last good snapshot is returned with stale: true.
 *  - If no snapshot has ever loaded, the result says available: false.
 *    No price is ever made up.
 */

export interface CoinDef {
  id: string;
  symbol: string;
  name: string;
}

export const MARKET_COINS: CoinDef[] = [
  { id: "bitcoin", symbol: "BTC", name: "Bitcoin" },
  { id: "ethereum", symbol: "ETH", name: "Ethereum" },
  { id: "solana", symbol: "SOL", name: "Solana" },
  { id: "ripple", symbol: "XRP", name: "XRP" },
  { id: "binancecoin", symbol: "BNB", name: "BNB" },
  { id: "dogecoin", symbol: "DOGE", name: "Dogecoin" },
  { id: "cardano", symbol: "ADA", name: "Cardano" },
  { id: "chainlink", symbol: "LINK", name: "Chainlink" },
  { id: "bitcoin-cash", symbol: "BCH", name: "Bitcoin Cash" },
  { id: "litecoin", symbol: "LTC", name: "Litecoin" },
];

export const COINGECKO_BASE = "https://api.coingecko.com/api/v3";
export const COINGECKO_SOURCE_URL = "https://www.coingecko.com/";
export const MARKET_TTL_MS = 60_000;
const CHART_TTL_MS = 5 * 60_000;
const FAILURE_COOLDOWN_MS = 15_000;
const REQUEST_TIMEOUT_MS = 30_000;
const CHART_TIMEOUT_MS = 30_000;

export const CHART_RANGES = [1, 7, 30, 90, 365] as const;
export type ChartDays = (typeof CHART_RANGES)[number];

export interface MarketCoin {
  id: string;
  symbol: string;
  name: string;
  image: string | null;
  price: number;
  change24h: number | null;
  change7d: number | null;
  marketCap: number | null;
  volume24h: number | null;
  high24h: number | null;
  low24h: number | null;
  /** Hourly prices for the last 7 days, downsampled for small payloads. */
  sparkline: number[];
}

export interface MarketSnapshot {
  available: boolean;
  stale: boolean;
  /** When the prices in this snapshot were fetched from CoinGecko (ISO). */
  fetchedAt: string | null;
  coins: MarketCoin[];
  source: "CoinGecko";
}

export interface ChartPoint {
  t: number;
  p: number;
}

export interface ChartResult {
  available: boolean;
  stale: boolean;
  fetchedAt: string | null;
  coinId: string;
  days: ChartDays;
  points: ChartPoint[];
}

interface ChartCacheEntry {
  result: ChartResult;
  at: number;
}

interface MarketCache {
  snapshot: MarketSnapshot | null;
  snapshotAt: number;
  inFlight: Promise<MarketSnapshot | null> | null;
  lastFailureAt: number;
  charts: Map<string, ChartCacheEntry>;
  chartInFlight: Map<string, Promise<ChartResult | null>>;
  diskLoaded: boolean;
}

const GLOBAL_KEY = "__vantoraMarketCache";

function cache(): MarketCache {
  const holder = globalThis as typeof globalThis & { [GLOBAL_KEY]?: MarketCache };
  if (!holder[GLOBAL_KEY]) {
    holder[GLOBAL_KEY] = {
      snapshot: null,
      snapshotAt: 0,
      inFlight: null,
      lastFailureAt: 0,
      charts: new Map(),
      chartInFlight: new Map(),
      diskLoaded: false,
    };
  }
  return holder[GLOBAL_KEY]!;
}

function diskPath(): string {
  const base = process.env.VERCEL ? "/tmp" : path.join(process.cwd(), ".data");
  return path.join(base, "vantora-market-cache.json");
}

async function loadDiskSnapshot(): Promise<void> {
  const c = cache();
  if (c.diskLoaded) return;
  c.diskLoaded = true;
  if (c.snapshot) return;
  try {
    const raw = await fs.readFile(diskPath(), "utf8");
    const parsed = JSON.parse(raw) as { snapshot?: MarketSnapshot };
    const snap = parsed.snapshot;
    if (snap && snap.available && Array.isArray(snap.coins) && snap.coins.length > 0 && snap.fetchedAt) {
      c.snapshot = snap;
      c.snapshotAt = Date.parse(snap.fetchedAt) || 0;
    }
  } catch {
    // No disk cache yet. This is normal on a first run.
  }
}

async function saveDiskSnapshot(snapshot: MarketSnapshot): Promise<void> {
  try {
    await fs.mkdir(path.dirname(diskPath()), { recursive: true });
    await fs.writeFile(diskPath(), JSON.stringify({ snapshot }), "utf8");
  } catch {
    // A read-only filesystem is fine: the in-memory cache still works.
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function num(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function downsample(values: number[], target: number): number[] {
  if (values.length <= target) return values;
  const step = values.length / target;
  const out: number[] = [];
  for (let i = 0; i < target; i += 1) {
    out.push(values[Math.min(values.length - 1, Math.floor(i * step))]!);
  }
  out[out.length - 1] = values[values.length - 1]!;
  return out;
}

function coingeckoHeaders(): Record<string, string> {
  const headers: Record<string, string> = { accept: "application/json" };
  const key = process.env.COINGECKO_API_KEY?.trim();
  if (key) headers["x-cg-demo-api-key"] = key;
  return headers;
}

function isTimeoutError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const name = (error as { name?: string }).name ?? "";
  return name === "TimeoutError" || name === "AbortError" || /timeout/i.test(error.message);
}

function orderCoins(coins: MarketCoin[]): MarketCoin[] {
  const order = new Map(MARKET_COINS.map((coin, index) => [coin.id, index]));
  return [...coins].sort((a, b) => (order.get(a.id) ?? 999) - (order.get(b.id) ?? 999));
}

function unavailableSnapshot(): MarketSnapshot {
  return { available: false, stale: true, fetchedAt: null, coins: [], source: "CoinGecko" };
}

async function fetchMarketSnapshot(): Promise<MarketSnapshot | null> {
  const ids = MARKET_COINS.map((coin) => coin.id).join(",");
  const url =
    `${COINGECKO_BASE}/coins/markets?vs_currency=usd&ids=${encodeURIComponent(ids)}` +
    "&order=market_cap_desc&per_page=10&page=1&sparkline=true&price_change_percentage=24h,7d";
  try {
    const response = await fetch(url, {
      cache: "no-store",
      headers: coingeckoHeaders(),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) {
      console.error(`[markets] CoinGecko answered ${response.status}`);
      return null;
    }
    const payload: unknown = await response.json();
    if (!Array.isArray(payload)) return null;

    const fetchedAt = new Date().toISOString();
    const coins: MarketCoin[] = [];
    for (const row of payload) {
      if (!isRecord(row)) continue;
      const id = typeof row.id === "string" ? row.id : "";
      const def = MARKET_COINS.find((coin) => coin.id === id);
      if (!def) continue;
      const price = num(row.current_price);
      if (price == null) continue;

      let sparkline: number[] = [];
      const spark = row.sparkline_in_7d;
      if (isRecord(spark) && Array.isArray(spark.price)) {
        sparkline = spark.price.filter((item): item is number => typeof item === "number" && Number.isFinite(item));
      }

      coins.push({
        id: def.id,
        symbol: def.symbol,
        name: def.name,
        image: typeof row.image === "string" ? row.image : null,
        price,
        change24h: num(row.price_change_percentage_24h),
        change7d: num(row.price_change_percentage_7d_in_currency),
        marketCap: num(row.market_cap),
        volume24h: num(row.total_volume),
        high24h: num(row.high_24h),
        low24h: num(row.low_24h),
        sparkline: downsample(sparkline, 56),
      });
    }
    if (coins.length === 0) return null;
    return { available: true, stale: false, fetchedAt, coins: orderCoins(coins), source: "CoinGecko" };
  } catch (error) {
    if (!isTimeoutError(error)) {
      console.error("[markets] CoinGecko request failed:", error instanceof Error ? error.message : error);
    }
    return null;
  }
}

/** Returns live prices, or the last good snapshot marked stale. */
export async function getMarketSnapshot(): Promise<MarketSnapshot> {
  const c = cache();
  await loadDiskSnapshot();
  const now = Date.now();

  if (c.snapshot && now - c.snapshotAt < MARKET_TTL_MS) {
    return { ...c.snapshot, stale: false };
  }

  if (!c.inFlight) {
    if (c.lastFailureAt && now - c.lastFailureAt < FAILURE_COOLDOWN_MS) {
      return c.snapshot ? { ...c.snapshot, stale: true } : unavailableSnapshot();
    }
    c.inFlight = fetchMarketSnapshot()
      .then(async (fresh) => {
        if (fresh) {
          c.snapshot = fresh;
          c.snapshotAt = Date.now();
          c.lastFailureAt = 0;
          await saveDiskSnapshot(fresh);
        } else {
          c.lastFailureAt = Date.now();
        }
        return fresh;
      })
      .catch(() => {
        c.lastFailureAt = Date.now();
        return null;
      })
      .finally(() => {
        c.inFlight = null;
      });
  }

  const fresh = await c.inFlight;
  if (fresh) return fresh;
  return c.snapshot ? { ...c.snapshot, stale: true } : unavailableSnapshot();
}

export function coinById(id: string): CoinDef | null {
  return MARKET_COINS.find((coin) => coin.id === id) ?? null;
}

export function parseChartDays(value: string | null): ChartDays | null {
  const parsed = Number(value);
  return (CHART_RANGES as readonly number[]).includes(parsed) ? (parsed as ChartDays) : null;
}

async function fetchChart(coinId: string, days: ChartDays): Promise<ChartResult | null> {
  const url = `${COINGECKO_BASE}/coins/${encodeURIComponent(coinId)}/market_chart?vs_currency=usd&days=${days}`;
  try {
    const response = await fetch(url, {
      cache: "no-store",
      headers: coingeckoHeaders(),
      signal: AbortSignal.timeout(CHART_TIMEOUT_MS),
    });
    if (!response.ok) {
      console.error(`[markets] CoinGecko chart answered ${response.status}`);
      return null;
    }
    const payload: unknown = await response.json();
    if (!isRecord(payload) || !Array.isArray(payload.prices)) return null;
    const points: ChartPoint[] = [];
    for (const item of payload.prices) {
      if (!Array.isArray(item)) continue;
      const t = num(item[0]);
      const p = num(item[1]);
      if (t != null && p != null) points.push({ t, p });
    }
    if (points.length < 2) return null;
    return {
      available: true,
      stale: false,
      fetchedAt: new Date().toISOString(),
      coinId,
      days,
      points: downsamplePoints(points, 240),
    };
  } catch (error) {
    if (!isTimeoutError(error)) {
      console.error("[markets] CoinGecko chart request failed:", error instanceof Error ? error.message : error);
    }
    return null;
  }
}

function downsamplePoints(points: ChartPoint[], target: number): ChartPoint[] {
  if (points.length <= target) return points;
  const step = points.length / target;
  const out: ChartPoint[] = [];
  for (let i = 0; i < target; i += 1) {
    out.push(points[Math.min(points.length - 1, Math.floor(i * step))]!);
  }
  out[out.length - 1] = points[points.length - 1]!;
  return out;
}

/** Daily chart data for one coin. Cached 5 minutes. Falls back to the last good chart. */
export async function getCoinChart(coinId: string, days: ChartDays): Promise<ChartResult> {
  const def = coinById(coinId);
  const empty = (stale: boolean, fetchedAt: string | null): ChartResult => ({
    available: false,
    stale,
    fetchedAt,
    coinId,
    days,
    points: [],
  });
  if (!def) return empty(false, null);

  const c = cache();
  const key = `${coinId}:${days}`;
  const cached = c.charts.get(key);
  const now = Date.now();
  if (cached && now - cached.at < CHART_TTL_MS) {
    return { ...cached.result, stale: false };
  }

  let pending = c.chartInFlight.get(key);
  if (!pending) {
    pending = fetchChart(coinId, days)
      .then((fresh) => {
        if (fresh) c.charts.set(key, { result: fresh, at: Date.now() });
        return fresh;
      })
      .catch(() => null)
      .finally(() => {
        c.chartInFlight.delete(key);
      });
    c.chartInFlight.set(key, pending);
  }

  const fresh = await pending;
  if (fresh) return fresh;
  return cached ? { ...cached.result, stale: true } : empty(true, null);
}
