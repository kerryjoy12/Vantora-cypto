interface SparklineProps {
  values: number[];
  width?: number;
  height?: number;
  direction?: "up" | "down" | "flat";
  className?: string;
}

/** Small inline SVG line chart for the 7-day price column. */
export function Sparkline({ values, width = 112, height = 34, direction = "flat", className }: SparklineProps) {
  const clean = values.filter((value) => Number.isFinite(value));
  if (clean.length < 2) {
    return (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={className} aria-hidden="true">
        <line x1="2" y1={height / 2} x2={width - 2} y2={height / 2} stroke="var(--line-strong)" strokeDasharray="3 3" />
      </svg>
    );
  }

  const min = Math.min(...clean);
  const max = Math.max(...clean);
  const span = max - min || 1;
  const pad = 3;
  const stepX = (width - pad * 2) / (clean.length - 1);
  const points = clean.map((value, index) => {
    const x = pad + index * stepX;
    const y = pad + (1 - (value - min) / span) * (height - pad * 2);
    return [x, y] as const;
  });
  const line = points.map(([x, y], index) => `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${line} L${points[points.length - 1]![0].toFixed(1)} ${height} L${points[0]![0].toFixed(1)} ${height} Z`;
  const stroke = direction === "up" ? "var(--up)" : direction === "down" ? "var(--down)" : "var(--muted)";

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={className ? `sparkline ${className}` : "sparkline"}
      role="img"
      aria-label={`7-day price trend, ${direction === "up" ? "up" : direction === "down" ? "down" : "flat"}`}
      style={{ color: stroke }}
    >
      <path d={area} fill="currentColor" opacity="0.12" />
      <path d={line} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
