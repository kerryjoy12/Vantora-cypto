import { NextResponse } from "next/server";
import { syncAllSources, syncSource } from "@/lib/blogger/sync";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const sourceId = url.searchParams.get("source");
  try {
    if (sourceId) {
      const res = await syncSource(sourceId);
      return NextResponse.json(res);
    }
    const results = await syncAllSources();
    return NextResponse.json({ results });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  return GET(request);
}
