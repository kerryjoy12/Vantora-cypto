import { NextResponse, type NextRequest } from "next/server";
import { coinById, getCoinChart, parseChartDays } from "@/lib/markets";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest, { params }: { params: Promise<{ coinId: string }> }) {
  const { coinId } = await params;
  if (!coinById(coinId)) {
    return NextResponse.json({ error: "Unknown coin." }, { status: 404 });
  }
  const days = parseChartDays(request.nextUrl.searchParams.get("days"));
  if (!days) {
    return NextResponse.json({ error: "Supported ranges: 1, 7, 30, 90 or 365 days." }, { status: 400 });
  }
  const chart = await getCoinChart(coinId, days);
  return NextResponse.json(chart, { headers: { "Cache-Control": "no-store" } });
}
