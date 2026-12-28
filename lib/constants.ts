export const SITE_NAME = "VANTORA";
export const SITE_TAGLINE = "Independent crypto news, markets and analysis.";
export const SITE_DESCRIPTION =
  "VANTORA covers crypto markets, regulation, DeFi and digital assets with clear reporting, sharp analysis and plain-English guides.";

export const NAV_LINKS = [
  { label: "News", href: "/news" },
  { label: "Markets", href: "/markets" },
  { label: "Prices", href: "/prices" },
  { label: "Regulation", href: "/regulation" },
  { label: "DeFi", href: "/defi" },
  { label: "Learn", href: "/learn" },
  { label: "Videos", href: "/videos" },
] as const;

export const SITE_CATEGORY_SLUGS = ["news", "markets", "regulation", "defi", "learn"] as const;

export const MAX_IMAGE_BYTES = 6 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"] as const;

export const COIN_TAGS = [
  "BTC",
  "ETH",
  "SOL",
  "XRP",
  "BNB",
  "DOGE",
  "ADA",
  "LINK",
  "BCH",
  "LTC",
] as const;

export const COIN_TAG_COLORS: Record<string, string> = {
  BTC: "#f7931a",
  ETH: "#8c9eff",
  SOL: "#14f195",
  XRP: "#7dd3fc",
  BNB: "#f3ba2f",
  DOGE: "#c2a633",
  ADA: "#3b82f6",
  LINK: "#4f7cff",
  BCH: "#8dc351",
  LTC: "#9ca3af",
};

export type CoinTag = (typeof COIN_TAGS)[number];

export function isCoinTag(value: string): value is CoinTag {
  return (COIN_TAGS as readonly string[]).includes(value);
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
}
