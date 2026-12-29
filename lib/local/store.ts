import "server-only";
import { createHmac, randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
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

const STORE_DIR = path.join(process.cwd(), ".data");
const STORE_PATH = path.join(STORE_DIR, "vantora-dev.json");

let storeCache: LocalStore | null = null;
const SESSION_COOKIE = "vantora_dev_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8;

export const LOCAL_ADMIN = { email: "admin@vantora.local", password: "VantoraAdmin!2026" };
export const LOCAL_WRITER = { email: "jonah@vantora.local", password: "VantoraWriter!2026" };

function hashPassword(password: string, salt: string): string {
  return scryptSync(password, Buffer.from(salt, "hex"), 64).toString("hex");
}

function makeUser(email: string, fullName: string, role: UserRole, approved: boolean, password: string, id: string): LocalUser {
  const salt = randomBytes(16).toString("hex");
  return {
    id,
    email: email.toLowerCase(),
    full_name: fullName,
    role,
    approved,
    created_at: new Date("2026-12-01T09:00:00.000Z").toISOString(),
    password_salt: salt,
    password_hash: hashPassword(password, salt),
  };
}

function makeSeedStore(): LocalStore {
  const admin = makeUser(LOCAL_ADMIN.email, "Avery Stone", "admin", true, LOCAL_ADMIN.password, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1");
  const writer = makeUser(LOCAL_WRITER.email, "Jonah Reed", "writer", true, LOCAL_WRITER.password, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2");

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

export async function readLocalStore(): Promise<LocalStore> {
  if (storeCache) return storeCache;
  try {
    const raw = await readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as LocalStore;
    if (!parsed.siteSettings) parsed.siteSettings = { ga_measurement_id: null };
    if (!parsed.postViews) parsed.postViews = [];
    if (!parsed.bloggerSources) parsed.bloggerSources = [];
    if (!parsed.bloggerSyncRuns) parsed.bloggerSyncRuns = [];
    if (!parsed.bloggerImportedPosts) parsed.bloggerImportedPosts = [];
    storeCache = parsed;
    return parsed;
  } catch {
    const seeded = makeSeedStore();
    await writeLocalStore(seeded);
    return seeded;
  }
}

export async function writeLocalStore(store: LocalStore): Promise<void> {
  await mkdir(STORE_DIR, { recursive: true });
  await writeFile(STORE_PATH, JSON.stringify(store, null, 2), "utf8");
  storeCache = store;
}

export function newId(): string {
  return randomUUID();
}

// ---------------------------------------------------------------------------
// Development-only auth helpers
// ---------------------------------------------------------------------------
function sessionSecret(): string {
  return process.env.LOCAL_AUTH_SECRET || "vantora-local-development-secret-only";
}

function sign(value: string): string {
  return createHmac("sha256", sessionSecret()).update(value).digest("base64url");
}

export function createLocalSessionToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS }),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifyLocalSessionToken(token: string | undefined): string | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { uid?: string; exp?: number };
    if (!data.uid || !data.exp || data.exp < Math.floor(Date.now() / 1000)) return null;
    return data.uid;
  } catch {
    return null;
  }
}

export const LOCAL_SESSION_COOKIE = SESSION_COOKIE;

export async function verifyLocalPassword(user: LocalUser, password: string): Promise<boolean> {
  const candidate = hashPassword(password, user.password_salt);
  const a = Buffer.from(candidate, "hex");
  const b = Buffer.from(user.password_hash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function hashLocalPassword(password: string): Promise<{ hash: string; salt: string }> {
  const salt = randomBytes(16).toString("hex");
  return { hash: hashPassword(password, salt), salt };
}
