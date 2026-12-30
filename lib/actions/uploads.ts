"use server";

import { AuthError, requireApprovedUser } from "@/lib/auth";
import { getR2 } from "@/lib/storage/r2";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/constants";
import { storageBucket } from "@/lib/backend";
import { db } from "@/lib/data/core";
import { isSupabaseConfigured } from "@/lib/backend";

export interface UploadResult {
  ok: boolean;
  url?: string;
  error?: string;
}

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

/** Check file signatures so a renamed non-image cannot be uploaded. */
function ascii(bytes: Uint8Array, start: number, length: number): string {
  let out = "";
  for (let i = start; i < start + length && i < bytes.length; i += 1) {
    out += String.fromCharCode(bytes[i]);
  }
  return out;
}

function equalsBytes(bytes: Uint8Array, start: number, expected: number[]): boolean {
  if (bytes.length < start + expected.length) return false;
  for (let i = 0; i < expected.length; i += 1) {
    if (bytes[start + i] !== expected[i]) return false;
  }
  return true;
}

function detectedType(buffer: Uint8Array): string | null {
  if (buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "image/jpeg";
  if (equalsBytes(buffer, 0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  const head6 = ascii(buffer, 0, 6);
  if (head6 === "GIF87a" || head6 === "GIF89a") return "image/gif";
  if (ascii(buffer, 0, 4) === "RIFF" && ascii(buffer, 8, 4) === "WEBP") return "image/webp";
  if (ascii(buffer, 4, 4) === "ftyp") {
    const brand = ascii(buffer, 8, 4);
    if (brand === "avif" || brand === "avis" || brand === "mif1") return "image/avif";
  }
  return null;
}

export async function uploadImageAction(formData: FormData): Promise<UploadResult> {
  try {
    await requireApprovedUser();
    const file = formData.get("file");
    if (!(file instanceof File)) return { ok: false, error: "Choose an image file." };
    if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
      return { ok: false, error: "Use a JPG, PNG, WebP, AVIF or GIF image." };
    }
    if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
      return { ok: false, error: "Image must be 6 MB or smaller." };
    }
    const buffer = new Uint8Array(await file.arrayBuffer());
    const realType = detectedType(buffer);
    if (!realType || !(ALLOWED_IMAGE_TYPES as readonly string[]).includes(realType)) {
      return { ok: false, error: "That file does not look like a supported image." };
    }

    const folder = String(formData.get("folder") ?? "posts").replace(/[^a-z0-9-]/gi, "").slice(0, 20) || "posts";
    const filename = `${folder}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${EXTENSIONS[realType]}`;

    if (isSupabaseConfigured()) {
      const bucket = storageBucket();
      const client = db();
      const uploadBody = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer;
      const { error } = await client.storage.from(bucket).upload(filename, uploadBody, {
        contentType: realType,
        cacheControl: "31536000",
        upsert: false,
      });
      if (error) {
        console.error("[uploadImageAction]", error.message);
        return { ok: false, error: "Upload failed. Check the Supabase Storage bucket and try again." };
      }
      const { data } = client.storage.from(bucket).getPublicUrl(filename);
      return { ok: true, url: data.publicUrl };
    }

    // Development local backend (Cloudflare-compatible: R2 or in-memory).
    const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${EXTENSIONS[realType]}`;
    const key = `${folder}/${safeName}`;
    const bucket = await getR2();
    if (bucket) {
      await bucket.put(key, buffer, { httpMetadata: { contentType: realType } });
      return { ok: true, url: `/uploads/${safeName}` };
    }
    const g = globalThis as typeof globalThis & { __vantoraUploads?: Map<string, { data: Uint8Array; type: string }> };
    if (!g.__vantoraUploads) g.__vantoraUploads = new Map();
    g.__vantoraUploads.set(safeName, { data: buffer, type: realType });
    return { ok: true, url: `/uploads/${safeName}` };
  } catch (error) {
    if (error instanceof AuthError) return { ok: false, error: error.message };
    console.error("[uploadImageAction]", error);
    return { ok: false, error: "Upload failed. Try again." };
  }
}
