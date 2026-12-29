export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const globalKey = "__vantora_blogger_sync_started__";
  const g = globalThis as Record<string, unknown>;
  if (g[globalKey]) return;
  g[globalKey] = true;

  const INTERVAL_MS = 5 * 60 * 1000;
  async function run() {
    try {
      const { syncAllSources } = await import(/* webpackIgnore: true */ "./lib/blogger/sync");
      await syncAllSources();
    } catch (e) {
      console.error("[blogger-sync]", e instanceof Error ? e.message : e);
    }
  }
  // initial delay 60s to let server boot
  setTimeout(() => {
    run();
    setInterval(run, INTERVAL_MS);
  }, 60_000);
}
