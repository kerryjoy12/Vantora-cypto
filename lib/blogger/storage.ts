import "server-only";
import { d1Get, d1Set } from "@/lib/storage/d1";

const MEMORY_KEY = "__vantoraBloggerStorage";
function memory(): Record<string, unknown> {
  const g = globalThis as typeof globalThis & { [MEMORY_KEY]?: Record<string, unknown> };
  if (!g[MEMORY_KEY]) g[MEMORY_KEY] = {};
  return g[MEMORY_KEY]!;
}

async function getJson<T>(key: string): Promise<T | null> {
  const fromD1 = await d1Get<T>(`blogger:${key}`);
  if (fromD1 !== null && fromD1 !== undefined) return fromD1;
  const mem = memory()[key];
  return (mem === undefined ? null : (mem as T)) ?? null;
}

async function setJson(key: string, value: unknown): Promise<void> {
  memory()[key] = value;
  await d1Set(`blogger:${key}`, value);
}

export async function savePreview(data: unknown): Promise<void> {
  await setJson("preview", data);
}

export async function loadPreview<T = unknown>(): Promise<T | null> {
  return (await getJson<T>("preview")) ?? null;
}

export async function clearPreview(): Promise<void> {
  await setJson("preview", null);
}

export async function saveResults(data: unknown): Promise<void> {
  await setJson("results", data);
}

export async function loadResults<T = unknown>(): Promise<T | null> {
  return (await getJson<T>("results")) ?? null;
}

export interface ImportedMap {
  [bloggerId: string]: string; // postId
}

export async function loadImported(): Promise<ImportedMap> {
  const data = await getJson<ImportedMap>("imported");
  return (data && typeof data === "object" ? data : {}) as ImportedMap;
}

export async function saveImported(map: ImportedMap): Promise<void> {
  await setJson("imported", map);
}