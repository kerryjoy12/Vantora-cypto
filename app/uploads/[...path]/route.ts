import { getR2 } from "@/lib/storage/r2";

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

function extname(name: string): string {
  const idx = name.lastIndexOf(".");
  return idx >= 0 ? name.slice(idx).toLowerCase() : "";
}

export async function GET(_request: Request, context: { params: Promise<{ path: string[] }> }): Promise<Response> {
  const { path: parts } = await context.params;
  const segments = (parts ?? []).filter(Boolean);
  if (segments.length !== 1) return notFound();

  const name = segments[0];
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(name) || name.includes("..")) return notFound();
  const type = CONTENT_TYPES[extname(name)];
  if (!type) return notFound();

  // In-memory fallback for local dev uploads.
  const g = globalThis as typeof globalThis & { __vantoraUploads?: Map<string, { data: Uint8Array; type: string }> };
  const mem = g.__vantoraUploads?.get(name);
  if (mem) {
    return new Response(new Uint8Array(mem.data), {
      status: 200,
      headers: {
        "Content-Type": mem.type ? `image/${mem.type.replace("image/", "")}` : type,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }

  const bucket = await getR2();
  if (bucket) {
    try {
      const obj = await bucket.get(name);
      if (obj) {
        const data = await obj.arrayBuffer();
        return new Response(new Uint8Array(data), {
          status: 200,
          headers: {
            "Content-Type": obj.httpMetadata?.contentType || type,
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      }
    } catch {
      // fall through to 404
    }
  }

  return notFound();
}