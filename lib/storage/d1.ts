/* eslint-disable @typescript-eslint/no-explicit-any */
import "server-only";

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function getD1(): Promise<any | null> {
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const ctx = await getCloudflareContext({ async: true });
    const db = (ctx?.env as Record<string, unknown> | undefined)?.DB;
    if (db) {
      await ensureTable(db);
      return db;
    }
    return null;
  } catch {
    return null;
  }
}

let tableEnsured = false;
async function ensureTable(db: any): Promise<void> {
  if (tableEnsured) return;
  try {
    await db
      .prepare(
        "CREATE TABLE IF NOT EXISTS app_storage (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL)",
      )
      .run();
    tableEnsured = true;
  } catch {
    // Ignore: table may already exist or D1 is unavailable.
  }
}

export async function d1Get<T = unknown>(key: string): Promise<T | null> {
  const db = await getD1();
  if (!db) return null;
  try {
    const row = await db.prepare("SELECT value FROM app_storage WHERE key = ?").bind(key).first();
    if (!row?.value) return null;
    return JSON.parse(row.value) as T;
  } catch {
    return null;
  }
}

export async function d1Set(key: string, value: unknown): Promise<void> {
  const db = await getD1();
  if (!db) return;
  try {
    await db
      .prepare(
        "INSERT INTO app_storage (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at",
      )
      .bind(key, JSON.stringify(value), new Date().toISOString())
      .run();
  } catch {
    // Best effort. In-memory cache still holds the data.
  }
}