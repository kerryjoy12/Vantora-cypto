/* eslint-disable @typescript-eslint/no-explicit-any */
import "server-only";

export async function getR2(): Promise<any | null> {
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const ctx = await getCloudflareContext({ async: true });
    const bucket = (ctx?.env as Record<string, unknown> | undefined)?.MEDIA_BUCKET;
    return bucket ?? null;
  } catch {
    return null;
  }
}

export async function r2Put(key: string, data: Uint8Array | ArrayBuffer, contentType: string): Promise<string | null> {
  const bucket = await getR2();
  if (!bucket) return null;
  try {
    await bucket.put(key, data, { httpMetadata: { contentType } });
    return key;
  } catch {
    return null;
  }
}

export async function r2Get(key: string): Promise<any | null> {
  const bucket = await getR2();
  if (!bucket) return null;
  try {
    return await bucket.get(key);
  } catch {
    return null;
  }
}