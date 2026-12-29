import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), ".data");
const PREVIEW_PATH = path.join(DATA_DIR, "blogger-preview.json");
const RESULTS_PATH = path.join(DATA_DIR, "blogger-results.json");
const IMPORTED_PATH = path.join(DATA_DIR, "blogger-imported.json");

async function ensureDir() {
  await mkdir(DATA_DIR, { recursive: true });
}

export async function savePreview(data: unknown): Promise<void> {
  await ensureDir();
  await writeFile(PREVIEW_PATH, JSON.stringify(data, null, 2), "utf8");
}

export async function loadPreview<T = unknown>(): Promise<T | null> {
  try {
    const raw = await readFile(PREVIEW_PATH, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function clearPreview(): Promise<void> {
  await ensureDir();
  await writeFile(PREVIEW_PATH, "null", "utf8");
}

export async function saveResults(data: unknown): Promise<void> {
  await ensureDir();
  await writeFile(RESULTS_PATH, JSON.stringify(data, null, 2), "utf8");
}

export async function loadResults<T = unknown>(): Promise<T | null> {
  try {
    const raw = await readFile(RESULTS_PATH, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export interface ImportedMap {
  [bloggerId: string]: string; // postId
}

export async function loadImported(): Promise<ImportedMap> {
  try {
    const raw = await readFile(IMPORTED_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return (parsed && typeof parsed === "object" ? parsed : {}) as ImportedMap;
  } catch {
    return {};
  }
}

export async function saveImported(map: ImportedMap): Promise<void> {
  await ensureDir();
  await writeFile(IMPORTED_PATH, JSON.stringify(map, null, 2), "utf8");
}
