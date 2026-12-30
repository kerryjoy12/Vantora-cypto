import "server-only";
import { d1Get, d1Set } from "@/lib/storage/d1";
import { seedAuthors, seedCategories, seedPosts, seedVideos } from "@/lib/seed-data";
import type {
  Author,
  BloggerImportedPost,
  BloggerSource,
  BloggerSyncRun,
  Category,
  LocalUser,
  PostRecord,
  PostView,
  Subscriber,
  UserRole,
  Video,
} from "@/lib/types";

export interface LocalStore {
  categories: Category[];
  authors: Author[];
  posts: PostRecord[];
  videos: Video[];
  subscribers: Subscriber[];
  users: LocalUser[];
  siteSettings: { ga_measurement_id: string | null };
  postViews: PostView[];
  bloggerSources: BloggerSource[];
  bloggerSyncRuns: BloggerSyncRun[];
  bloggerImportedPosts: BloggerImportedPost[];
}

let storeCache: LocalStore | null = null;
const SESSION_COOKIE = "vantora_dev_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8;

export const LOCAL_ADMIN = { email: "admin@vantora.local", password: "VantoraAdmin!2026" };
export const LOCAL_WRITER = { email: "jonah@vantora.local", password: "VantoraWriter!2026" };

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function hexToBytes(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function base64UrlEncodeBytes(bytes: Uint8Array): string {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlEncodeString(value: string): string {
  return base64UrlEncodeBytes(new TextEncoder().encode(value));
}

function base64UrlDecodeToString(value: string): string {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function timingSafeEqualStrings(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  const aBytes = new TextEncoder().encode(a);
  const bBytes = new TextEncoder().encode(b);
  if (aBytes.length !== bBytes.length) return false;
  let diff = 0;
  for (let i = 0; i < aBytes.length; i += 1) diff |= aBytes[i] ^ bBytes[i];
  return diff === 0;
}

function timingSafeEqualHex(a: string, b: string): boolean {
  return timingSafeEqualStrings(a, b);
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const keyMaterial = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const saltBytes = hexToBytes(salt) as Uint8Array<ArrayBuffer>;
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: saltBytes, iterations: 100000, hash: "SHA-256" },
    keyMaterial,
    256,
  );
  return bytesToHex(new Uint8Array(bits));
}

async function makeUser(
  email: string,
  fullName: string,
  role: UserRole,
  approved: boolean,
  password: string,
  id: string,
): Promise<LocalUser> {
  const salt = bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
  return {
    id,
    email: email.toLowerCase(),
    full_name: fullName,
    role,
    approved,
    created_at: new Date("2026-12-01T09:00:00.000Z").toISOString(),
    password_salt: salt,
    password_hash: await hashPassword(password, salt),
  };
}

async function makeSeedStore(): Promise<LocalStore> {
  const admin = await makeUser(LOCAL_ADMIN.email, "Avery Stone", "admin", true, LOCAL_ADMIN.password, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1");
  const writer = await makeUser(LOCAL_WRITER.email, "Jonah Reed", "writer", true, LOCAL_WRITER.password, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2");

  const authors = seedAuthors.map((author) => ({
    ...author,
    user_id: author.slug === "jonah-reed" ? writer.id : null,
  }));

  const posts: PostRecord[] = seedPosts.map((post) => ({
    ...post,
    video_url: post.video_url ?? "",
    created_by: post.created_by ?? null,
  }));

  return {
    categories: seedCategories.map((category) => ({ ...category, created_at: new Date("2026-12-01T09:00:00.000Z").toISOString() })),
    authors: authors.map((author) => ({ ...author, created_at: new Date("2026-12-01T09:00:00.000Z").toISOString() })),
    posts,
    videos: seedVideos.map((video) => ({ ...video, created_at: video.published_at })),
    subscribers: [],
    users: [admin, writer],
    siteSettings: { ga_measurement_id: null },
    postViews: [],
    bloggerSources: [],
    bloggerSyncRuns: [],
    bloggerImportedPosts: [],
  };
}

function normalizeStore(parsed: LocalStore): LocalStore {
  if (!parsed.siteSettings) parsed.siteSettings = { ga_measurement_id: null };
  if (!parsed.postViews) parsed.postViews = [];
  if (!parsed.bloggerSources) parsed.bloggerSources = [];
  if (!parsed.bloggerSyncRuns) parsed.bloggerSyncRuns = [];
  if (!parsed.bloggerImportedPosts) parsed.bloggerImportedPosts = [];
  return parsed;
}

export async function readLocalStore(): Promise<LocalStore> {
  if (storeCache) return storeCache;
  const fromD1 = await d1Get<LocalStore>("local_store");
  if (fromD1) {
    const parsed = normalizeStore(fromD1);
    storeCache = parsed;
    return parsed;
  }
  const seeded = await makeSeedStore();
  await writeLocalStore(seeded);
  return seeded;
}

export async function writeLocalStore(store: LocalStore): Promise<void> {
  storeCache = store;
  await d1Set("local_store", store);
}

export function newId(): string {
  return crypto.randomUUID();
}

// ---------------------------------------------------------------------------
// Development-only auth helpers
// ---------------------------------------------------------------------------
function sessionSecret(): string {
  return process.env.LOCAL_AUTH_SECRET || "vantora-local-development-secret-only";
}

async function sign(value: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(sessionSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return base64UrlEncodeBytes(new Uint8Array(sig));
}

export async function createLocalSessionToken(userId: string): Promise<string> {
  const payload = base64UrlEncodeString(
    JSON.stringify({ uid: userId, exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS }),
  );
  const signature = await sign(payload);
  return `${payload}.${signature}`;
}

export async function verifyLocalSessionToken(token: string | undefined): Promise<string | null> {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = await sign(payload);
  if (!timingSafeEqualStrings(signature, expected)) return null;
  try {
    const data = JSON.parse(base64UrlDecodeToString(payload)) as { uid?: string; exp?: number };
    if (!data.uid || !data.exp || data.exp < Math.floor(Date.now() / 1000)) return null;
    return data.uid;
  } catch {
    return null;
  }
}

export const LOCAL_SESSION_COOKIE = SESSION_COOKIE;

export async function verifyLocalPassword(user: LocalUser, password: string): Promise<boolean> {
  const candidate = await hashPassword(password, user.password_salt);
  return timingSafeEqualHex(candidate, user.password_hash);
}

export async function hashLocalPassword(password: string): Promise<{ hash: string; salt: string }> {
  const salt = bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
  return { hash: await hashPassword(password, salt), salt };
}