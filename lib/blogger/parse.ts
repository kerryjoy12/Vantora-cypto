import "server-only";

export interface BloggerImage {
  src: string;
  alt: string;
}

export interface BloggerPost {
  bloggerId: string;
  type: string;
  status: "published" | "draft";
  trashed: boolean;
  author: string;
  title: string;
  content: string;
  metaDescription: string;
  created: string | null;
  published: string | null;
  updated: string | null;
  labels: string[];
  filename: string | null;
  bloggerUrl: string | null;
  images: BloggerImage[];
}

function decodeXmlEntities(value: string): string {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

function tagText(block: string, tag: string): string {
  // Matches <tag ...>...</tag> (non-greedy) including namespaced tags like blogger:type
  const re = new RegExp(`<${tag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[^>]*>([\\s\\S]*?)</${tag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}>`, "i");
  const m = block.match(re);
  if (!m) return "";
  return decodeXmlEntities(m[1].trim());
}


function allAttrValues(block: string, tag: string, attr: string): string[] {
  const re = new RegExp(`<${tag}[^>]*\\b${attr}=['"]([^'"]*)['"][^>]*/?>`, "gi");
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(block)) !== null) out.push(decodeXmlEntities(m[1]));
  return out;
}

export function parseBloggerXml(xml: string): BloggerPost[] {
  const posts: BloggerPost[] = [];
  const entryRegex = /<entry\b[^>]*>([\s\S]*?)<\/entry>/gi;
  let m: RegExpExecArray | null;
  while ((m = entryRegex.exec(xml)) !== null) {
    const block = m[1];

    const type = tagText(block, "blogger:type") || tagText(block, "type");
    if (type && type.toUpperCase() !== "POST") continue;

    const trashedRaw = tagText(block, "blogger:trashed");
    const trashed = trashedRaw.toUpperCase() === "TRUE";

    const id = tagText(block, "id");
    const title = tagText(block, "title");
    const author = tagText(block, "name") || "Blogger";
    const content = tagText(block, "content");
    const metaDescription = tagText(block, "blogger:metaDescription");
    const created = tagText(block, "blogger:created") || null;
    const published = tagText(block, "published") || null;
    const updated = tagText(block, "updated") || null;
    const statusRaw = (tagText(block, "blogger:status") || "LIVE").toUpperCase();
    const status: "published" | "draft" = statusRaw === "DRAFT" ? "draft" : "published";
    const filename = tagText(block, "blogger:filename") || null;

    const labels = allAttrValues(block, "category", "term").filter(
      (term) => term && !term.startsWith("tag:blogger.com"),
    );
    // Remove scheme-only category entries: keep terms that are not URLs
    const cleanLabels = labels.filter((l) => !/^https?:\/\//.test(l) && !l.startsWith("tag:"));

    const images: BloggerImage[] = [];
    const imgRe = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
    let im: RegExpExecArray | null;
    while ((im = imgRe.exec(content)) !== null) {
      const src = im[1];
      const altMatch = im[0].match(/alt=["']([^"']*)["']/i);
      images.push({ src, alt: altMatch ? decodeXmlEntities(altMatch[1]) : title });
    }

    const bloggerUrl = filename ? `https://www.vantora.buzz${filename}` : null;

    if (!title && !content) continue;

    posts.push({
      bloggerId: id || `post-${posts.length}`,
      type: type || "POST",
      status,
      trashed,
      author,
      title: title || "Untitled",
      content,
      metaDescription,
      created,
      published,
      updated,
      labels: cleanLabels,
      filename,
      bloggerUrl,
      images,
    });
  }
  return posts;
}

export function isBloggerXml(xml: string): boolean {
  return /<feed\b[^>]*xmlns:blogger/i.test(xml) || /schemas\.google\.com\/blogger/i.test(xml);
}
