import "server-only";
import type { Category } from "@/lib/types";

interface KeywordEntry {
  slug: string;
  // A trailing * matches any word ending (e.g. regulat* -> regulation, regulatory).
  keywords: string[];
}

const KEYWORD_MAP: KeywordEntry[] = [
  {
    slug: "regulation",
    keywords: [
      "regulation*",
      "regulator*",
      "regulatory",
      "policy",
      "policies",
      "law",
      "laws",
      "legal",
      "court",
      "courts",
      "lawsuit*",
      "litigation",
      "sue",
      "sued",
      "sues",
      "sec",
      "cftc",
      "doj",
      "justice department",
      "treasury",
      "tax",
      "taxes",
      "taxation",
      "licensing",
      "licence",
      "license*",
      "compliance",
      "government",
      "congress",
      "senate",
      "parliament",
      "legislation",
      "legislative",
      "bill",
      "bills",
      "ban",
      "bans",
      "banned",
      "banning",
      "sanction*",
      "fine",
      "fines",
      "fined",
      "penalty",
      "penalties",
      "enforcement",
      "rulemaking",
      "fed",
      "federal reserve",
      "interest rate*",
      "fomc",
      "central bank",
      "cbdc",
      "white house",
      "antitrust",
      "settlement",
      "indictment",
      "fraud charge*",
      "money laundering",
      "aml",
      "kyc",
      "crackdown",
      "oversight",
      "subpoena",
      "hearing",
    ],
  },
  {
    slug: "defi",
    keywords: [
      "defi",
      "decentralized finance",
      "decentralised finance",
      "stablecoin*",
      "stable coin*",
      "lending",
      "lender*",
      "borrow*",
      "staking",
      "stake*",
      "restaking",
      "yield*",
      "liquidity",
      "protocol*",
      "smart contract*",
      "dex",
      "dexes",
      "dapp",
      "dapps",
      "dao",
      "daos",
      "nft",
      "nfts",
      "tokenization",
      "tokenisation",
      "tokenized",
      "tokenised",
      "rwa",
      "real-world asset*",
      "on-chain",
      "onchain",
      "bridge*",
      "wrapped",
      "yield farming",
      "liquidity pool*",
      "uniswap",
      "aave",
      "chainlink",
      "token launch",
      "airdrop*",
      "web3",
      "layer 2",
      "layer-2",
      "rollup*",
      "vault*",
      "collateral",
      "perpetual*",
    ],
  },
  {
    slug: "markets",
    keywords: [
      "market",
      "markets",
      "price",
      "prices",
      "priced",
      "trading",
      "trader*",
      "trade",
      "trades",
      "traded",
      "invest*",
      "rally",
      "rallies",
      "rallied",
      "surge*",
      "soar*",
      "jump*",
      "drop*",
      "fall*",
      "fell",
      "crash*",
      "slump*",
      "plunge*",
      "tumble*",
      "slide*",
      "gain*",
      "loss",
      "losses",
      "bull",
      "bear",
      "bullish",
      "bearish",
      "all-time high",
      "ath",
      "etf",
      "etfs",
      "futures",
      "options",
      "derivatives",
      "index",
      "indices",
      "nasdaq",
      "dow",
      "s&p",
      "wall street",
      "stock",
      "stocks",
      "equities",
      "earnings",
      "volume",
      "market cap",
      "capitalization",
      "chart",
      "charts",
      "forecast*",
      "prediction*",
      "outlook",
      "halving",
      "whale*",
      "exchange",
      "exchanges",
      "coinbase",
      "binance",
      "kraken",
      "bybit",
      "okx",
      "altcoin*",
      "portfolio",
      "hedge",
      "fund",
      "funds",
      "inflow*",
      "outflow*",
      "accumulation",
      "capitulation",
      "volatility",
      "correction",
      "breakout",
      "resistance",
      "support level",
      "miners",
      "mining",
      "hashrate",
      "spot",
      "leverage",
      "liquidation*",
      "open interest",
      "ticker",
      "valuation",
      "ipo",
      "bond",
      "bonds",
      "bond yield*",
      "treasury yield*",
      "macro",
      "inflation",
      "recession",
    ],
  },
  {
    slug: "learn",
    keywords: [
      "learn",
      "learning",
      "guide",
      "guides",
      "tutorial*",
      "beginner*",
      "basics",
      "how to",
      "explain*",
      "education*",
      "what is",
      "academy",
      "course",
      "courses",
      "tips",
      "checklist",
      "glossary",
      "faq",
      "step by step",
      "walkthrough",
      "primer",
      "definition",
      "understand*",
      "mistake*",
      "safety",
      "scam*",
      "phishing",
      "private key*",
      "seed phrase",
      "wallet safety",
      "quantum",
    ],
  },
  {
    slug: "news",
    keywords: [
      "news",
      "breaking",
      "latest",
      "update",
      "updates",
      "announce*",
      "launch*",
      "unveil*",
      "report",
      "reports",
      "partnership*",
      "acquire*",
      "acquisition*",
      "appoint*",
      "hire*",
      "hiring",
      "milestone",
      "press release",
      "exclusive",
      "interview*",
      "opinion",
      "editorial",
      "daily",
      "weekly",
      "roundup",
      "headline*",
      "event",
      "hack",
      "hacked",
      "hacker*",
      "exploit*",
      "breach*",
      "outage*",
      "halted",
      "halts",
      "stolen",
      "theft",
      "disruption",
    ],
  },
];

// Coin names are a weak signal for Markets. They never outrank article keywords.
const COIN_SIGNALS = ["bitcoin", "btc", "ethereum", "ether", "eth", "solana", "sol", "xrp", "ripple", "dogecoin", "doge", "cardano", "ada", "bnb", "litecoin", "ltc", "chainlink", "link"].map(
  (coin) => keywordRegex(coin),
);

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

export interface CategoryMatchInput {
  title?: string;
  body?: string;
}

export interface CategoryMatchResult {
  categoryId: string | null;
  matchedLabel: string | null;
  unmatchedLabels: string[];
  matchedBy: "direct" | "keyword" | "fallback" | "none";
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function keywordRegex(keyword: string): RegExp {
  const wildcard = keyword.endsWith("*");
  const base = wildcard ? keyword.slice(0, -1) : keyword;
  const parts = base.split(/\s+/).map(escapeRegex);
  const body = parts.join("\\s+") + (wildcard ? "[a-z]*" : "");
  return new RegExp(`(?<![a-z0-9])${body}(?![a-z0-9])`, "i");
}

const COMPILED_KEYWORDS = new Map<string, Array<{ raw: string; re: RegExp }>>();

function compiledKeywords(slug: string): Array<{ raw: string; re: RegExp }> {
  let list = COMPILED_KEYWORDS.get(slug);
  if (!list) {
    const entry = KEYWORD_MAP.find((item) => item.slug === slug);
    list = (entry?.keywords ?? []).map((raw) => ({ raw, re: keywordRegex(raw) }));
    COMPILED_KEYWORDS.set(slug, list);
  }
  return list;
}

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

function directMatches(label: string, category: Category): boolean {
  const slug = category.slug.toLowerCase();
  const name = category.name.toLowerCase();
  if (label === slug || label === name) return true;
  if (`${slug}s` === label || slug === `${label}s`) return true;
  if (`${name}s` === label || name === `${label}s`) return true;
  return false;
}

function keywordHits(text: string, slug: string): string[] {
  if (!text) return [];
  const hits: string[] = [];
  for (const { raw, re } of compiledKeywords(slug)) {
    if (re.test(text)) hits.push(raw);
  }
  return hits;
}

/**
 * Pick the best existing category for a Blogger post.
 *
 * Labels are the strongest signal (direct name/slug match, then keywords).
 * The title and body text are used as a fallback when labels are missing or
 * too generic (for example, a post tagged only with a coin name).
 *
 * Never creates categories. If no signal matches, falls back to News (or the
 * first category) and reports matchedBy: "fallback".
 */
export function matchCategory(
  labels: string[],
  categories: Category[],
  input: CategoryMatchInput = {},
): CategoryMatchResult {
  const normalized = labels.map((label) => normalizeText(label)).filter(Boolean);
  if (categories.length === 0) {
    return { categoryId: null, matchedLabel: null, unmatchedLabels: normalized, matchedBy: "none" };
  }

  const labelText = normalized.join(" | ");
  const titleText = normalizeText(input.title ?? "");
  const bodyText = normalizeText(input.body ?? "").slice(0, 4000);

  const scores = new Map<string, number>();
  const directHits = new Map<string, string>();
  for (const category of categories) {
    let score = 0;
    let directLabel: string | null = null;
    for (const label of normalized) {
      if (directMatches(label, category)) {
        score += 100;
        if (!directLabel) directLabel = label;
      }
    }
    if (directLabel) directHits.set(category.id, directLabel);

    const slug = category.slug.toLowerCase();
    // Labels: strongest signal.
    score += keywordHits(labelText, slug).length * 5;
    // Title: strong signal.
    score += keywordHits(titleText, slug).length * 3;
    // Body: weak signal, capped so length does not dominate.
    score += Math.min(keywordHits(bodyText, slug).length, 6);

    // Coin names are a weak Markets signal (labels and title only).
    if (slug === "markets") {
      let coinScore = 0;
      for (const re of COIN_SIGNALS) {
        if (re.test(labelText)) coinScore += 1;
        if (re.test(titleText)) coinScore += 1;
      }
      score += Math.min(coinScore, 4);
    }

    // Also use the category's own name as a soft signal in the title/body.
    const nameParts = category.name.toLowerCase().split(/\s+/).filter((part) => part.length >= 4);
    if (nameParts.length > 0) {
      const nameRe = new RegExp(`(?<![a-z0-9])${nameParts.map(escapeRegex).join("\\s+")}(?![a-z0-9])`, "i");
      if (nameRe.test(titleText)) score += 2;
      if (nameRe.test(bodyText)) score += 1;
    }

    scores.set(category.id, score);
  }

  let best: Category | null = null;
  let bestScore = 0;
  for (const category of categories) {
    const score = scores.get(category.id) ?? 0;
    if (score > bestScore) {
      bestScore = score;
      best = category;
    }
  }

  if (!best || bestScore === 0) {
    const news = categories.find((c) => c.slug.toLowerCase() === "news" || c.name.toLowerCase() === "news");
    const fallback = news ?? categories[0];
    return {
      categoryId: fallback?.id ?? null,
      matchedLabel: null,
      unmatchedLabels: normalized,
      matchedBy: "fallback",
    };
  }

  const slug = best.slug.toLowerCase();
  const directLabel = directHits.get(best.id) ?? null;
  const matchedLabel =
    directLabel ??
    normalized.find((label) => keywordHits(label, slug).length > 0) ??
    null;

  const unmatchedLabels = normalized.filter((label) => {
    if (directMatches(label, best)) return false;
    if (keywordHits(label, slug).length > 0) return false;
    return true;
  });

  return {
    categoryId: best.id,
    matchedLabel,
    unmatchedLabels,
    matchedBy: directLabel ? "direct" : "keyword",
  };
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
