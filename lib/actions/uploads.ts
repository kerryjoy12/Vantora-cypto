"use server";

import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { AuthError, requireApprovedUser } from "@/lib/auth";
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
function detectedType(buffer: Buffer): string | null {
  if (buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "image/jpeg";
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  const head6 = buffer.subarray(0, 6).toString("ascii");
  if (head6 === "GIF87a" || head6 === "GIF89a") return "image/gif";
  if (buffer.subarray(0, 4).toString("ascii") === "RIFF" && buffer.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  if (buffer.subarray(4, 8).toString("ascii") === "ftyp") {
    const brand = buffer.subarray(8, 12).toString("ascii");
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
    const buffer = Buffer.from(await file.arrayBuffer());
    const realType = detectedType(buffer);
    if (!realType || !(ALLOWED_IMAGE_TYPES as readonly string[]).includes(realType)) {
      return { ok: false, error: "That file does not look like a supported image." };
    }

    const folder = String(formData.get("folder") ?? "posts").replace(/[^a-z0-9-]/gi, "").slice(0, 20) || "posts";
    const filename = `${folder}/${Date.now()}-${randomUUID().slice(0, 8)}.${EXTENSIONS[realType]}`;

    if (isSupabaseConfigured()) {
      const bucket = storageBucket();
      const client = db();
      const { error } = await client.storage.from(bucket).upload(filename, buffer, {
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

    // Development local backend.
    const safeName = `${Date.now()}-${randomUUID().slice(0, 8)}.${EXTENSIONS[realType]}`;
    const dir = path.join(process.cwd(), "public", "uploads");
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, safeName), buffer);
    return { ok: true, url: `/uploads/${safeName}` };
  } catch (error) {
    if (error instanceof AuthError) return { ok: false, error: error.message };
    console.error("[uploadImageAction]", error);
    return { ok: false, error: "Upload failed. Try again." };
  }
}
