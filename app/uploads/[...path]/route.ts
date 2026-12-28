import { readFile, stat } from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
};

function notFound(): Response {
  return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

/**
 * Serve images that local mode writes to public/uploads at runtime.
 * The production server only knows files that existed at build time, so new
 * uploads need this route to load.
 */
export async function GET(_request: Request, context: { params: Promise<{ path: string[] }> }): Promise<Response> {
  const { path: parts } = await context.params;
  const segments = (parts ?? []).filter(Boolean);
  if (segments.length !== 1) return notFound();

  const name = segments[0];
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(name) || name.includes("..")) return notFound();
  const type = CONTENT_TYPES[path.extname(name).toLowerCase()];
  if (!type) return notFound();

  const filePath = path.join(process.cwd(), "public", "uploads", name);
  try {
    const info = await stat(filePath);
    if (!info.isFile()) return notFound();
    const file = await readFile(filePath);
    return new Response(new Uint8Array(file), {
      status: 200,
      headers: {
        "Content-Type": type,
        "Content-Length": String(info.size),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return notFound();
  }
}
