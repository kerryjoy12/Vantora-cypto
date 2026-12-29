import "server-only";
import type { Category } from "@/lib/types";

const KEYWORD_MAP: Array<{ slug: string; keywords: string[] }> = [
  { slug: "regulation", keywords: ["regulation", "policy", "law", "sec", "court", "tax", "licensing", "compliance", "legal", "government", "fed", "federal reserve", "interest rates", "rates"] },
  { slug: "defi", keywords: ["defi", "stablecoin", "lending", "staking", "rwa", "tokenis", "liquidity", "yield", "protocol", "smart contract", "ethereum price"] },
  { slug: "markets", keywords: ["market", "price", "trading", "investing", "bitcoin price", "btc price", "crypto prices", "nasdaq", "wall street", "institutional", "etf", "futures", "derivatives", "market cap", "chart", "forecast", "prediction"] },
  { slug: "learn", keywords: ["learn", "guide", "beginner", "how to", "basics", "safety", "wallet", "security", "private keys", "quantum"] },
  { slug: "news", keywords: ["news", "crypto news", "cryptocurrency news"] },
];

const COIN_LABEL_MAP: Record<string, string> = {
  bitcoin: "BTC",
  btc: "BTC",
  ethereum: "ETH",
  eth: "ETH",
  solana: "SOL",
  sol: "SOL",
  ripple: "XRP",
  xrp: "XRP",
  binancecoin: "BNB",
  bnb: "BNB",
  dogecoin: "DOGE",
  doge: "DOGE",
  cardano: "ADA",
  ada: "ADA",
  chainlink: "LINK",
  link: "LINK",
  "bitcoin-cash": "BCH",
  bch: "BCH",
  litecoin: "LTC",
  ltc: "LTC",
};

export function matchCategory(labels: string[], categories: Category[]): { categoryId: string | null; matchedLabel: string | null; unmatchedLabels: string[] } {
  const normalized = labels.map((l) => l.toLowerCase().trim());
  const bySlug = new Map(categories.map((c) => [c.slug.toLowerCase(), c]));
  const byName = new Map(categories.map((c) => [c.name.toLowerCase(), c]));

  // Direct name/slug match first
  for (const label of normalized) {
    if (bySlug.has(label)) return { categoryId: bySlug.get(label)!.id, matchedLabel: label, unmatchedLabels: normalized.filter((l) => l !== label) };
    if (byName.has(label)) return { categoryId: byName.get(label)!.id, matchedLabel: label, unmatchedLabels: normalized.filter((l) => l !== label) };
  }

  // Keyword scoring
  const scores = new Map<string, number>();
  for (const cat of categories) scores.set(cat.id, 0);
  for (const label of normalized) {
    for (const entry of KEYWORD_MAP) {
      const cat = categories.find((c) => c.slug.toLowerCase() === entry.slug);
      if (!cat) continue;
      if (entry.keywords.some((kw) => label.includes(kw))) {
        scores.set(cat.id, (scores.get(cat.id) ?? 0) + 1);
      }
    }
  }

  let bestId: string | null = null;
  let bestScore = 0;
  for (const [id, score] of scores) {
    if (score > bestScore) {
      bestScore = score;
      bestId = id;
    }
  }

  // Default to News category if available, else first category
  if (!bestId || bestScore === 0) {
    const news = categories.find((c) => c.slug.toLowerCase() === "news" || c.name.toLowerCase() === "news");
    bestId = news ? news.id : (categories[0]?.id ?? null);
  }

  const matchedLabel = bestScore > 0 ? normalized.find((l) => KEYWORD_MAP.some((e) => e.keywords.some((kw) => l.includes(kw)) && categories.find((c) => c.id === bestId)?.slug.toLowerCase() === e.slug)) ?? null : null;

  return { categoryId: bestId, matchedLabel, unmatchedLabels: normalized };
}

export function extractCoinTags(labels: string[]): string[] {
  const out = new Set<string>();
  for (const label of labels) {
    const key = label.toLowerCase().trim();
    if (COIN_LABEL_MAP[key]) out.add(COIN_LABEL_MAP[key]);
    const upper = label.toUpperCase().replace(/[^A-Z]/g, "");
    if (["BTC", "ETH", "SOL", "XRP", "BNB", "DOGE", "ADA", "LINK", "BCH", "LTC"].includes(upper)) out.add(upper);
  }
  return Array.from(out);
}
