"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { formatUsd } from "@/lib/markets-format";
import type { ChartDays, ChartResult } from "@/lib/markets";

const RANGES: { days: ChartDays; label: string }[] = [
  { days: 1, label: "1D" },
  { days: 7, label: "7D" },
  { days: 30, label: "30D" },
  { days: 90, label: "90D" },
  { days: 365, label: "1Y" },
];

const WIDTH = 820;
const HEIGHT = 320;
const PAD_X = 12;
const PAD_TOP = 18;
const PAD_BOTTOM = 30;

function shortDate(t: number, days: ChartDays): string {
  const date = new Date(t);
  if (days === 1) {
    return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" }).format(date) + " UTC";
  }
  if (days === 365) {
    return new Intl.DateTimeFormat("en-US", { month: "short", year: "2-digit", timeZone: "UTC" }).format(date);
  }
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(date);
}

export function CoinChart({ coinId, initialDays = 7 }: { coinId: string; initialDays?: ChartDays }) {
  const [days, setDays] = useState<ChartDays>(initialDays);
  const [data, setData] = useState<ChartResult | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const requestRef = useRef(0);

  const load = useCallback(async (range: ChartDays) => {
    const id = ++requestRef.current;
    setState("loading");
    try {
      const response = await fetch(`/api/markets/${coinId}/chart?days=${range}`, { cache: "no-store" });
      if (!response.ok) throw new Error(`Status ${response.status}`);
      const result = (await response.json()) as ChartResult;
      if (id !== requestRef.current) return;
      if (!result.available || result.points.length < 2) {
        setData(null);
        setState("error");
        return;
      }
      setData(result);
      setState("ready");
    } catch {
      if (id !== requestRef.current) return;
      setData(null);
      setState("error");
    }
  }, [coinId]);

  useEffect(() => {
    void load(days);
  }, [days, load]);

  const geometry = useMemo(() => {
    if (!data || data.points.length < 2) return null;
    const points = data.points;
    const prices = points.map((point) => point.p);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const span = max - min || max || 1;
    const innerW = WIDTH - PAD_X * 2;
    const innerH = HEIGHT - PAD_TOP - PAD_BOTTOM;
    const coords = points.map((point, index) => {
      const x = PAD_X + (index / (points.length - 1)) * innerW;
      const y = PAD_TOP + (1 - (point.p - min) / span) * innerH;
      return [x, y] as const;
    });
    const line = coords.map(([x, y], index) => `${index === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`).join(" ");
    const area = `${line} L${coords[coords.length - 1]![0].toFixed(2)} ${HEIGHT - PAD_BOTTOM} L${coords[0]![0].toFixed(2)} ${HEIGHT - PAD_BOTTOM} Z`;
    const first = points[0]!;
    const last = points[points.length - 1]!;
    const change = ((last.p - first.p) / first.p) * 100;
    const mid = Math.round((points.length - 1) / 2);
    return { line, area, min, max, first, last, change, mid, midPoint: points[mid]! };
  }, [data]);

  const dir = geometry ? (geometry.change >= 0 ? "up" : "down") : "flat";

  return (
    <section className="chart-panel" aria-label={`${coinId} price chart`}>
      <div className="chart-head">
        <div>
          <h2 className="chart-title">Price history</h2>
          {geometry ? (
            <p className={`chart-summary change ${dir}`}>
              {formatUsd(geometry.last.p)}{" "}
              <span>
                {geometry.change >= 0 ? "+" : ""}
                {geometry.change.toFixed(2)}% over {days === 1 ? "24 hours" : days === 365 ? "1 year" : `${days} days`}
              </span>
            </p>
          ) : null}
        </div>
        <div className="range-tabs" role="group" aria-label="Chart time range">
          {RANGES.map((range) => (
            <button
              key={range.days}
              type="button"
              className={range.days === days ? "active" : undefined}
              aria-pressed={range.days === days}
              onClick={() => setDays(range.days)}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {state === "loading" ? (
        <div className="chart-status" role="status">
          Loading chart from CoinGecko…
        </div>
      ) : null}

      {state === "error" ? (
        <div className="chart-status chart-error" role="alert">
          Chart data is not available right now. CoinGecko did not answer.{" "}
          <button type="button" className="text-link as-button" onClick={() => void load(days)}>
            Try again
          </button>
        </div>
      ) : null}

      {state === "ready" && geometry ? (
        <>
          <svg
            className="chart-svg"
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            role="img"
            aria-label={`Price chart for ${coinId} over ${days} days, from ${formatUsd(geometry.min)} to ${formatUsd(geometry.max)}`}
          >
            <defs>
              <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={geometry.change >= 0 ? "#34d399" : "#f87171"} stopOpacity="0.28" />
                <stop offset="100%" stopColor={geometry.change >= 0 ? "#34d399" : "#f87171"} stopOpacity="0" />
              </linearGradient>
            </defs>
            {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
              const y = PAD_TOP + ratio * (HEIGHT - PAD_TOP - PAD_BOTTOM);
              return (
                <line
                  key={ratio}
                  x1={PAD_X}
                  x2={WIDTH - PAD_X}
                  y1={y}
                  y2={y}
                  stroke="rgba(255,255,255,0.07)"
                  strokeWidth="1"
                  strokeDasharray={ratio === 1 ? undefined : "3 5"}
                />
              );
            })}
            <path d={geometry.area} fill="url(#chart-fill)" />
            <path
              d={geometry.line}
              fill="none"
              stroke={geometry.change >= 0 ? "#34d399" : "#f87171"}
              strokeWidth="2.2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <circle
              cx={PAD_X + (WIDTH - PAD_X * 2)}
              cy={PAD_TOP + (1 - (geometry.last.p - geometry.min) / (geometry.max - geometry.min || 1)) * (HEIGHT - PAD_TOP - PAD_BOTTOM)}
              r="4"
              fill="#fff"
            />
            <text x={PAD_X} y={HEIGHT - 8} className="chart-axis-label">
              {shortDate(geometry.first.t, days)}
            </text>
            <text x={WIDTH / 2} y={HEIGHT - 8} textAnchor="middle" className="chart-axis-label">
              {shortDate(geometry.midPoint.t, days)}
            </text>
            <text x={WIDTH - PAD_X} y={HEIGHT - 8} textAnchor="end" className="chart-axis-label">
              {shortDate(geometry.last.t, days)}
            </text>
            <text x={PAD_X + 6} y={PAD_TOP + 4} className="chart-axis-label">
              High {formatUsd(geometry.max)}
            </text>
            <text x={PAD_X + 6} y={HEIGHT - PAD_BOTTOM - 6} className="chart-axis-label">
              Low {formatUsd(geometry.min)}
            </text>
          </svg>
          <p className="chart-footnote">
            Prices from CoinGecko · {data?.stale ? "Showing the last saved chart. " : ""}Updated{" "}
            {data?.fetchedAt
              ? `${new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" }).format(new Date(data.fetchedAt))} UTC`
              : "—"}
            . Charts show the value in US dollars.
          </p>
        </>
      ) : null}
    </section>
  );
}
