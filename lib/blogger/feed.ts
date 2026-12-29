import "server-only";

export interface FeedImage {
  src: string;
  alt: string;
}

export interface FeedEntry {
  id: string;
  title: string;
  content: string;
  published: string | null;
  updated: string | null;
  author: string;
  labels: string[];
  url: string | null;
  images: FeedImage[];
}

function decodeEntities(value: string): string {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

function stripCdata(value: string): string {
  const m = value.match(/^<!\[CDATA\[([\s\S]*?)\]\]>$/);
  return m ? m[1] : value;
}

function tagText(block: string, tag: string): string {
  const re = new RegExp(`<${tag.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&")}[^>]*>([\\s\\S]*?)</${tag.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&")}>`, "i");
  const m = block.match(re);
  if (!m) return "";
  return decodeEntities(stripCdata(m[1].trim()));
}

function attrValue(tag: string, attr: string): string | null {
  const re = new RegExp(`\\b${attr}=['"]([^'"]*)['"]`, "i");
  const m = tag.match(re);
  return m ? decodeEntities(m[1]) : null;
}

function allAttrValues(block: string, tag: string, attr: string): string[] {
  const re = new RegExp(`<${tag}[^>]*\\b${attr}=['"]([^'"]*)['"][^>]*/?>`, "gi");
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(block)) !== null) out.push(decodeEntities(m[1]));
  return out;
}

function extractImages(html: string, title: string): FeedImage[] {
  const out: FeedImage[] = [];
  const imgRe = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
  let m: RegExpExecArray | null;
  while ((m = imgRe.exec(html)) !== null) {
    const src = m[1];
    const altMatch = m[0].match(/alt=["']([^"']*)["']/i);
    out.push({ src, alt: altMatch ? decodeEntities(altMatch[1]) : title });
  }
  return out;
}

function parseAtom(xml: string): FeedEntry[] {
  const entries: FeedEntry[] = [];
  const entryRegex = /<entry\b[^>]*>([\s\S]*?)<\/entry>/gi;
  let m: RegExpExecArray | null;
  while ((m = entryRegex.exec(xml)) !== null) {
    const block = m[1];
    const title = tagText(block, "title");
    let content = tagText(block, "content");
    if (!content) content = tagText(block, "summary");
    const id = tagText(block, "id") || `entry-${entries.length}`;
    const published = tagText(block, "published") || null;
    const updated = tagText(block, "updated") || null;
    const author = tagText(block, "name") || "Blogger";
    const labels = allAttrValues(block, "category", "term").filter(
      (t) => t && !t.startsWith("tag:blogger.com") && !/^https?:\/\//.test(t) && !t.startsWith("tag:"),
    );
    // link alternate
    let url: string | null = null;
    const linkRe = /<link\b[^>]*>/gi;
    let lm: RegExpExecArray | null;
    while ((lm = linkRe.exec(block)) !== null) {
      const rel = attrValue(lm[0], "rel");
      if (rel === "alternate" || rel === null) {
        const href = attrValue(lm[0], "href");
        if (href && !url) url = href;
      }
    }
    const images = extractImages(content, title);
    if (!title && !content) continue;
    entries.push({ id, title: title || "Untitled", content, published, updated, author, labels, url, images });
  }
  return entries;
}

function parseRss(xml: string): FeedEntry[] {
  const entries: FeedEntry[] = [];
  const itemRegex = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
  let m: RegExpExecArray | null;
  while ((m = itemRegex.exec(xml)) !== null) {
    const block = m[1];
    const title = tagText(block, "title");
    let content = tagText(block, "content:encoded");
    if (!content) content = tagText(block, "description");
    const id = tagText(block, "guid") || tagText(block, "link") || `item-${entries.length}`;
    const published = tagText(block, "pubDate") || null;
    const updated = tagText(block, "updated") || null;
    const author = tagText(block, "dc:creator") || tagText(block, "author") || "Blogger";
    // categories
    const catRe = /<category[^>]*>([\s\S]*?)<\/category>/gi;
    const labels: string[] = [];
    let cm: RegExpExecArray | null;
    while ((cm = catRe.exec(block)) !== null) {
      const v = decodeEntities(stripCdata(cm[1].trim()));
      if (v) labels.push(v);
    }
    const url: string | null = tagText(block, "link") || null;
    const images = extractImages(content, title);
    if (!title && !content) continue;
    entries.push({ id, title: title || "Untitled", content, published, updated, author, labels, url, images });
  }
  return entries;
}

export function parseFeed(xml: string): FeedEntry[] {
  if (/<feed\b/i.test(xml)) return parseAtom(xml);
  if (/<rss\b/i.test(xml) || /<channel\b/i.test(xml)) return parseRss(xml);
  // try atom then rss
  const atom = parseAtom(xml);
  if (atom.length) return atom;
  return parseRss(xml);
}

export async function fetchFeed(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { "User-Agent": "Vantora-Blogger-Sync/1.0" },
    signal: AbortSignal.timeout(30000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Feed fetch failed: HTTP ${res.status}`);
  return await res.text();
}

export function testFeedUrl(url: string): Promise<{ ok: boolean; count: number; error?: string }> {
  return fetchFeed(url)
    .then((xml) => {
      const entries = parseFeed(xml);
      return { ok: true, count: entries.length };
    })
    .catch((e) => ({ ok: false, count: 0, error: e instanceof Error ? e.message : String(e) }));
}
