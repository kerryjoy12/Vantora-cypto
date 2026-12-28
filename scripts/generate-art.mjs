/**
 * Generates VANTORA's original cover artwork and social preview image.
 * Run with: node scripts/generate-art.mjs
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const OUT = path.join(process.cwd(), "public", "images");
await mkdir(OUT, { recursive: true });

const W = 1600;
const H = 900;

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function defs() {
  return `
  <defs>
    <radialGradient id="violetGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#a78bfa" stop-opacity="0.85"/>
      <stop offset="35%" stop-color="#7c3aed" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#050507" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="whiteGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.9"/>
      <stop offset="40%" stop-color="#c4b5fd" stop-opacity="0.4"/>
      <stop offset="100%" stop-color="#050507" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="panel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#201a35"/>
      <stop offset="50%" stop-color="#0e0c17"/>
      <stop offset="100%" stop-color="#060609"/>
    </linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#c4b5fd" stop-opacity="0.38"/>
      <stop offset="45%" stop-color="#7c3aed" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#0b0912" stop-opacity="0.85"/>
    </linearGradient>
    <linearGradient id="violet" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#6d28d9"/>
      <stop offset="55%" stop-color="#a78bfa"/>
      <stop offset="100%" stop-color="#ede9fe"/>
    </linearGradient>
    <linearGradient id="fadeLine" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#a78bfa" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="#050507" stop-opacity="0"/>
    </linearGradient>
    <pattern id="grid" width="56" height="56" patternUnits="userSpaceOnUse">
      <path d="M 56 0 L 0 0 0 56" fill="none" stroke="#ffffff" stroke-opacity="0.055" stroke-width="1"/>
    </pattern>
    <pattern id="dotGrid" width="32" height="32" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.3" fill="#c4b5fd" fill-opacity="0.2"/>
    </pattern>
    <filter id="blurXl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="60"/></filter>
    <filter id="blurMd" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
    <filter id="blurSm" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
    <filter id="softGlow" x="-80%" y="-80%" width="260%" height="260%">
      <feGaussianBlur stdDeviation="10" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer><feFuncA type="linear" slope="0.11"/></feComponentTransfer>
    </filter>
    <linearGradient id="vignette" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#000000" stop-opacity="0.18"/>
      <stop offset="55%" stop-color="#000000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.72"/>
    </linearGradient>
  </defs>`;
}

function frame(inner, { grid = true, dots = false } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    ${defs()}
    <rect width="${W}" height="${H}" fill="#050507"/>
    ${grid ? `<rect width="${W}" height="${H}" fill="url(#grid)"/>` : ""}
    ${dots ? `<rect width="${W}" height="${H}" fill="url(#dotGrid)"/>` : ""}
    ${inner}
    <rect width="${W}" height="${H}" fill="url(#vignette)"/>
    <rect width="${W}" height="${H}" filter="url(#grain)" opacity="0.55"/>
  </svg>`;
}

function glow(cx, cy, r, opacity = 0.9, id = "violetGlow") {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id})" opacity="${opacity}"/>`;
}

function floorGrid(y = 560) {
  const lines = [];
  for (let i = 0; i <= 14; i++) {
    const x = 800 + (i - 7) * 260;
    lines.push(`<line x1="800" y1="${y}" x2="${x}" y2="${H}" stroke="#a78bfa" stroke-opacity="0.22" stroke-width="1.2"/>`);
  }
  for (let i = 0; i < 8; i++) {
    const yy = y + Math.pow(i / 7, 1.9) * (H - y);
    lines.push(`<line x1="0" y1="${yy}" x2="${W}" y2="${yy}" stroke="#a78bfa" stroke-opacity="${0.08 + i * 0.018}" stroke-width="1"/>`);
  }
  return lines.join("");
}

function pathFrom(points) {
  return points.map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
}

function randomWalk(seed, { n = 26, x0 = 160, x1 = 1440, y0 = 560, amp = 120, drift = -60 } = {}) {
  const r = rng(seed);
  const pts = [];
  let y = y0;
  for (let i = 0; i < n; i++) {
    const x = x0 + ((x1 - x0) * i) / (n - 1);
    y += (r() - 0.5) * amp + drift / n;
    pts.push([x, Math.max(140, Math.min(760, y))]);
  }
  return pts;
}

function sceneChart(seed, { candles = true, accent = "#a78bfa" } = {}) {
  const r = rng(seed);
  const pts = randomWalk(seed, { n: 30, x0: 120, x1: 1480, y0: 600, amp: 96, drift: -150 });
  const line = pathFrom(pts);
  const area = `${line} L 1480 900 L 120 900 Z`;
  const shades = ["#7c3aed", "#a78bfa", "#c4b5fd", "#ddd6fe"];
  const elements = [
    glow(1180, 220, 520, 0.65),
    glow(300, 680, 360, 0.4),
    `<rect x="80" y="90" width="1440" height="680" rx="16" fill="#08070d" fill-opacity="0.45" stroke="#a78bfa" stroke-opacity="0.18"/>`,
    ...[0, 1, 2, 3, 4, 5].map((i) => `<line x1="120" y1="${140 + i * 105}" x2="1480" y2="${140 + i * 105}" stroke="#ffffff" stroke-opacity="0.06"/>`),
  ];
  if (candles) {
    let price = 600;
    for (let i = 0; i < 44; i++) {
      const x = 150 + i * 29.5;
      const change = (r() - 0.46) * 48;
      const open = price;
      price = Math.max(170, Math.min(720, price + change - 2.4));
      const close = price;
      const high = Math.min(740, Math.min(open, close) - r() * 28);
      const low = Math.max(130, Math.max(open, close) + r() * 28);
      const up = close < open;
      const top = Math.min(open, close);
      const h = Math.max(4, Math.abs(close - open));
      elements.push(
        `<line x1="${x}" y1="${high}" x2="${x}" y2="${low}" stroke="${up ? accent : "#6b7280"}" stroke-opacity="${up ? 0.85 : 0.55}" stroke-width="2"/>`,
        `<rect x="${x - 7}" y="${top}" width="14" height="${h}" rx="2" fill="${up ? "url(#violet)" : "#2a2a35"}" opacity="${up ? 0.95 : 0.85}"/>`,
      );
    }
  }
  const line2 = pathFrom(randomWalk(seed + 5, { n: 24, x0: 120, x1: 1480, y0: 470, amp: 60, drift: -70 }));
  elements.push(
    `<path d="${area}" fill="url(#fadeLine)" opacity="0.55"/>`,
    `<path d="${line}" fill="none" stroke="${accent}" stroke-width="4" stroke-linejoin="round" filter="url(#softGlow)"/>`,
    `<path d="${line2}" fill="none" stroke="#ffffff" stroke-opacity="0.5" stroke-width="2" stroke-dasharray="3 9"/>`,
    ...pts.filter((_, i) => i % 6 === 0).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#050507" stroke="${shades[2]}" stroke-width="3"/>`),
  );
  return elements.join("");
}

function sceneNetwork(seed, { nodes = 22, cubes = true } = {}) {
  const r = rng(seed);
  const els = [glow(800, 470, 560, 0.8), floorGrid(540)];
  const pts = Array.from({ length: nodes }, () => ({
    x: 220 + r() * 1160,
    y: 160 + r() * 600,
    s: 10 + r() * 26,
  }));
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i];
      const b = pts[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 260) {
        els.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#a78bfa" stroke-opacity="${0.38 - d / 750}" stroke-width="1.3"/>`);
      }
    }
  }
  for (const p of pts) {
    const s = p.s;
    els.push(
      `<rect x="${p.x - s / 2}" y="${p.y - s / 2}" width="${s}" height="${s}" rx="4" fill="url(#glass)" stroke="#c4b5fd" stroke-opacity="0.75" transform="rotate(${Math.round(r() * 30 - 15)} ${p.x} ${p.y})"/>`,
      `<circle cx="${p.x}" cy="${p.y}" r="${s * 0.14}" fill="#ffffff" filter="url(#softGlow)"/>`,
    );
  }
  if (cubes) {
    els.push(
      `<g opacity="0.9" transform="translate(690 285)">
        <path d="M210 0 L420 105 L420 330 L210 435 L0 330 L0 105 Z" fill="#0d0b16" fill-opacity="0.86" stroke="#a78bfa" stroke-opacity="0.6" stroke-width="2"/>
        <path d="M210 0 L420 105 L210 210 L0 105 Z" fill="url(#glass)"/>
        <path d="M0 105 L210 210 L210 435 L0 330 Z" fill="#7c3aed" fill-opacity="0.2"/>
        <path d="M420 105 L210 210 L210 435 L420 330 Z" fill="#a78bfa" fill-opacity="0.11"/>
        <path d="M210 0 L210 210 M0 105 L210 210 L420 105" fill="none" stroke="#ddd6fe" stroke-opacity="0.5" stroke-width="1.5"/>
      </g>`,
    );
  }
  return els.join("");
}

function sceneColumns(seed, { ring = true } = {}) {
  const r = rng(seed);
  const cols = [];
  for (let i = 0; i < 7; i++) {
    const x = 120 + i * 230;
    const h = 300 + r() * 160;
    const y = 700 - h;
    cols.push(
      `<rect x="${x}" y="${y}" width="86" height="${h}" fill="url(#panel)" stroke="#a78bfa" stroke-opacity="0.22"/>`,
      `<rect x="${x - 16}" y="${y - 22}" width="118" height="22" fill="#1c1730" stroke="#a78bfa" stroke-opacity="0.28"/>`,
      `<rect x="${x - 16}" y="700" width="118" height="24" fill="#141022" stroke="#a78bfa" stroke-opacity="0.22"/>`,
    );
  }
  const els = [
    glow(800, 380, 560, 0.8),
    floorGrid(720),
    `<rect y="724" width="${W}" height="28" fill="#0a0911"/>`,
    `<rect y="724" width="${W}" height="3" fill="#a78bfa" fill-opacity="0.35"/>`,
    ...cols,
  ];
  if (ring) {
    els.push(
      `<circle cx="800" cy="360" r="205" fill="url(#violetGlow)" opacity="0.65"/>`,
      `<circle cx="800" cy="360" r="150" fill="none" stroke="url(#violet)" stroke-width="26" filter="url(#softGlow)"/>`,
      `<circle cx="800" cy="360" r="150" fill="none" stroke="#ede9fe" stroke-opacity="0.6" stroke-width="2"/>`,
      `<circle cx="800" cy="360" r="104" fill="none" stroke="#c4b5fd" stroke-opacity="0.4" stroke-width="2" stroke-dasharray="14 12"/>`,
      ...[0, 60, 120, 180, 240, 300].map((deg) => {
        const a = (deg * Math.PI) / 180;
        return `<line x1="${800 + Math.cos(a) * 110}" y1="${360 + Math.sin(a) * 110}" x2="${800 + Math.cos(a) * 150}" y2="${360 + Math.sin(a) * 150}" stroke="#ddd6fe" stroke-width="4"/>`;
      }),
      `<path d="M742 280 L742 440 Q800 470 858 440 L858 280" fill="none" stroke="#ede9fe" stroke-width="10" stroke-linecap="round"/>`,
      `<path d="M800 280 L800 450 M768 322 C796 342 804 342 832 322 M768 378 C796 398 804 398 832 378" fill="none" stroke="#ede9fe" stroke-width="10" stroke-linecap="round"/>`,
    );
  }
  return els.join("");
}

function sceneOrbs(seed, { count = 9, rail = true } = {}) {
  const r = rng(seed);
  const els = [glow(820, 450, 600, 0.8)];
  if (rail) {
    els.push(
      `<path d="M-50 640 C 420 440, 1050 700, 1660 370" fill="none" stroke="#7c3aed" stroke-opacity="0.35" stroke-width="80" filter="url(#blurMd)"/>`,
      `<path d="M-50 640 C 420 440, 1050 700, 1660 370" fill="none" stroke="url(#violet)" stroke-width="2.5" stroke-opacity="0.8"/>`,
      `<path d="M-50 470 C 480 690, 1100 420, 1660 590" fill="none" stroke="#c4b5fd" stroke-opacity="0.35" stroke-width="1.5" stroke-dasharray="4 10"/>`,
    );
  }
  const orbs = Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    const x = 190 + t * 1220 + (r() - 0.5) * 90;
    const y = 430 + Math.sin(t * Math.PI * 2.2 + seed) * 150 + (r() - 0.5) * 80;
    const rad = 34 + r() * 74;
    return { x, y, rad };
  }).sort((a, b) => a.rad - b.rad);
  for (const o of orbs) {
    els.push(
      `<circle cx="${o.x}" cy="${o.y}" r="${o.rad}" fill="url(#glass)" stroke="#c4b5fd" stroke-opacity="0.6" stroke-width="1.6"/>`,
      `<ellipse cx="${o.x - o.rad * 0.28}" cy="${o.y - o.rad * 0.32}" rx="${o.rad * 0.38}" ry="${o.rad * 0.2}" fill="#ffffff" fill-opacity="0.18" transform="rotate(-28 ${o.x} ${o.y})"/>`,
      `<circle cx="${o.x}" cy="${o.y}" r="${o.rad * 0.3}" fill="none" stroke="#ede9fe" stroke-opacity="0.5" stroke-width="2"/>`,
    );
  }
  return els.join("");
}

function sceneBlocks(seed, { peaks = true } = {}) {
  const r = rng(seed);
  const els = [glow(860, 420, 560, 0.75), floorGrid(600)];
  const baseY = 690;
  for (let i = 0; i < 9; i++) {
    const x = 130 + i * 150;
    const h = 110 + r() * 340;
    const w = 96;
    const top = baseY - h;
    els.push(
      `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="url(#panel)" stroke="#a78bfa" stroke-opacity="0.4" stroke-width="1.5"/>`,
      `<rect x="${x}" y="${top}" width="${w}" height="7" fill="#a78bfa" fill-opacity="0.7"/>`,
      `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="url(#violetGlow)" opacity="${0.18 + r() * 0.25}"/>`,
    );
    for (let k = 1; k < Math.floor(h / 34); k++) {
      els.push(`<line x1="${x + 14}" y1="${top + k * 34}" x2="${x + w - 14}" y2="${top + k * 34}" stroke="#ffffff" stroke-opacity="0.07"/>`);
    }
  }
  if (peaks) {
    const pts = randomWalk(seed + 9, { n: 22, x0: 60, x1: 1540, y0: 560, amp: 130, drift: 80 });
    els.push(`<path d="${pathFrom(pts)}" fill="none" stroke="#ede9fe" stroke-opacity="0.7" stroke-width="2.5" filter="url(#softGlow)"/>`);
  }
  return els.join("");
}

function sceneShield(seed) {
  const els = [glow(800, 420, 600, 0.8), `<rect width="${W}" height="${H}" fill="url(#dotGrid)" opacity="0.7"/>`];
  const r = rng(seed);
  for (let i = 0; i < 44; i++) {
    const x = 80 + r() * 1440;
    const y = 60 + r() * 780;
    els.push(`<rect x="${x}" y="${y}" width="${4 + r() * 8}" height="${4 + r() * 8}" fill="#a78bfa" fill-opacity="${0.15 + r() * 0.5}" transform="rotate(${r() * 90} ${x} ${y})"/>`);
  }
  els.push(
    `<circle cx="800" cy="440" r="300" fill="none" stroke="#a78bfa" stroke-opacity="0.25" stroke-width="1.5" stroke-dasharray="2 14"/>`,
    `<circle cx="800" cy="440" r="378" fill="none" stroke="#a78bfa" stroke-opacity="0.14" stroke-width="1.5"/>`,
    `<path d="M800 165 L1065 265 L1065 470 C1065 640 950 760 800 835 C650 760 535 640 535 470 L535 265 Z" fill="#0c0a15" fill-opacity="0.88" stroke="#c4b5fd" stroke-opacity="0.72" stroke-width="3"/>`,
    `<path d="M800 165 L1065 265 L1065 470 C1065 640 950 760 800 835 Z" fill="url(#violetGlow)" opacity="0.45"/>`,
    `<circle cx="800" cy="450" r="118" fill="none" stroke="url(#violet)" stroke-width="24" filter="url(#softGlow)"/>`,
    `<circle cx="800" cy="450" r="52" fill="#050507" stroke="#ede9fe" stroke-width="6"/>`,
    `<rect x="783" y="414" width="34" height="74" rx="17" fill="#ede9fe"/>`,
    `<rect x="860" y="440" width="110" height="20" rx="10" fill="#ede9fe"/>`,
    `<rect x="930" y="440" width="20" height="46" rx="8" fill="#ede9fe"/>`,
    `<rect x="885" y="440" width="20" height="36" rx="8" fill="#ede9fe"/>`,
  );
  return els.join("");
}

function sceneGlobe(seed) {
  const r = rng(seed);
  const els = [glow(800, 440, 600, 0.9), floorGrid(700)];
  els.push(
    `<circle cx="800" cy="430" r="292" fill="#090812" stroke="#a78bfa" stroke-opacity="0.6" stroke-width="2"/>`,
    `<circle cx="800" cy="430" r="292" fill="url(#violetGlow)" opacity="0.5"/>`,
  );
  for (let i = 1; i < 7; i++) {
    const rx = 292 - i * 42;
    els.push(`<ellipse cx="800" cy="430" rx="${292 - i * 36}" ry="292" fill="none" stroke="#c4b5fd" stroke-opacity="${0.22 + i * 0.035}" stroke-width="1.4"/>`);
    els.push(`<ellipse cx="800" cy="430" rx="292" ry="${292 - i * 40}" fill="none" stroke="#c4b5fd" stroke-opacity="${0.18 + i * 0.03}" stroke-width="1.2"/>`);
  }
  els.push(
    `<ellipse cx="800" cy="430" rx="292" ry="105" fill="none" stroke="#a78bfa" stroke-opacity="0.5" stroke-width="2"/>`,
    `<ellipse cx="800" cy="430" rx="120" ry="292" fill="none" stroke="#a78bfa" stroke-opacity="0.35" stroke-width="1.6"/>`,
  );
  for (let i = 0; i < 16; i++) {
    const a = r() * Math.PI * 2;
    const r1 = 292 * Math.sqrt(r());
    const x = 800 + Math.cos(a) * r1;
    const y = 430 + Math.sin(a) * r1 * 0.92;
    els.push(`<circle cx="${x}" cy="${y}" r="${3 + r() * 6}" fill="#ede9fe" filter="url(#softGlow)"/>`);
  }
  for (let i = 0; i < 6; i++) {
    const a = r() * Math.PI * 2;
    const b = r() * Math.PI * 2;
    const x1 = 800 + Math.cos(a) * 240, y1 = 430 + Math.sin(a) * 180;
    const x2 = 800 + Math.cos(b) * 240, y2 = 430 + Math.sin(b) * 180;
    els.push(`<path d="M ${x1} ${y1} Q 800 160 ${x2} ${y2}" fill="none" stroke="#c4b5fd" stroke-opacity="0.36" stroke-width="1.6"/>`);
  }
  return els.join("");
}

function scenePayments(seed) {
  const r = rng(seed);
  const els = [glow(1080, 430, 520, 0.85), glow(360, 560, 380, 0.45)];
  for (let i = 0; i < 4; i++) {
    els.push(`<rect x="${210 + i * 78}" y="${590 - i * 26}" width="390" height="250" rx="26" fill="url(#panel)" stroke="#a78bfa" stroke-opacity="${0.2 + i * 0.12}" stroke-width="1.6" transform="rotate(${-12 + i * 3} 420 720)"/>`);
  }
  els.push(`<rect x="240" y="220" width="370" height="520" rx="46" fill="#09080f" stroke="#c4b5fd" stroke-opacity="0.7" stroke-width="3" transform="rotate(-9 425 480)"/>`);
  els.push(
    `<g transform="rotate(-9 425 480)">
      <rect x="272" y="280" width="306" height="340" rx="22" fill="url(#violetGlow)" opacity="0.55"/>
      <circle cx="425" cy="450" r="82" fill="none" stroke="url(#violet)" stroke-width="20" filter="url(#softGlow)"/>
      <path d="M425 404 L425 496 M393 438 C418 456 432 456 457 438 M393 468 C418 486 432 486 457 468" fill="none" stroke="#ede9fe" stroke-width="9" stroke-linecap="round"/>
    </g>`,
  );
  for (let i = 0; i < 8; i++) {
    const y = 250 + i * 58;
    const bend = i % 2 === 0 ? -70 : 70;
    els.push(
      `<path d="M 650 ${y} C 860 ${y + bend}, 1080 ${y - bend}, 1380 ${310 + i * 38}" fill="none" stroke="url(#violet)" stroke-opacity="${0.16 + r() * 0.35}" stroke-width="${1.4 + r() * 2}"/>`,
      `<circle cx="${1380 - (i % 3) * 40}" cy="${310 + i * 38}" r="6" fill="#ede9fe" filter="url(#softGlow)"/>`,
    );
  }
  return els.join("");
}

function sceneVault(seed) {
  const els = [glow(800, 450, 560, 0.85)];
  els.push(
    `<circle cx="800" cy="450" r="340" fill="#0b0912" stroke="#a78bfa" stroke-opacity="0.4" stroke-width="2"/>`,
    `<circle cx="800" cy="450" r="292" fill="url(#panel)" stroke="#c4b5fd" stroke-opacity="0.55" stroke-width="14"/>`,
    `<circle cx="800" cy="450" r="222" fill="#07060b" stroke="#a78bfa" stroke-opacity="0.6" stroke-width="3"/>`,
    `<circle cx="800" cy="450" r="150" fill="none" stroke="url(#violet)" stroke-width="20" filter="url(#softGlow)"/>`,
  );
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    els.push(`<line x1="${800 + Math.cos(a) * 172}" y1="${450 + Math.sin(a) * 172}" x2="${800 + Math.cos(a) * 292}" y2="${450 + Math.sin(a) * 292}" stroke="#c4b5fd" stroke-opacity="0.55" stroke-width="8" stroke-linecap="round"/>`);
  }
  els.push(
    `<circle cx="800" cy="450" r="46" fill="#0a0911" stroke="#ede9fe" stroke-width="5"/>`,
    `<path d="M800 366 L800 534 M716 450 L884 450" stroke="#ede9fe" stroke-width="9" stroke-linecap="round" filter="url(#softGlow)"/>`,
  );
  return els.join("");
}

function sceneRwa() {
  const els = [glow(850, 480, 580, 0.8), floorGrid(650)];
  const towers = [
    [210, 280, 170], [420, 450, 150], [610, 180, 190], [870, 360, 150], [1070, 240, 180], [1300, 410, 140],
  ];
  for (const [x, h, w] of towers) {
    const y = 730 - h;
    els.push(
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#panel)" stroke="#a78bfa" stroke-opacity="0.4"/>`,
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#violetGlow)" opacity="0.3"/>`,
    );
    for (let k = 1; k < h / 38; k++) {
      for (let j = 1; j < w / 32; j++) {
        els.push(`<rect x="${x + j * 30 - 10}" y="${y + k * 36}" width="12" height="5" fill="#ede9fe" fill-opacity="${0.08 + ((k * j) % 5) * 0.08}"/>`);
      }
    }
  }
  for (let i = 0; i < 6; i++) {
    const x = 280 + i * 190;
    const y = 180 + (i % 3) * 70;
    els.push(
      `<path d="M${x} ${y + 26} L${x + 34} ${y} L${x + 68} ${y + 26} L${x + 34} ${y + 52} Z" fill="url(#glass)" stroke="#ede9fe" stroke-opacity="0.7" stroke-width="2"/>`,
      `<line x1="${x + 34}" y1="${y + 52}" x2="${x + 34}" y2="${420 + (i % 3) * 80}" stroke="#c4b5fd" stroke-opacity="0.4" stroke-width="1.5" stroke-dasharray="4 7"/>`,
    );
  }
  return els.join("");
}

function sceneChecklist() {
  const els = [glow(800, 450, 560, 0.8)];
  els.push(
    `<rect x="480" y="120" width="640" height="720" rx="26" fill="#0b0912" stroke="#c4b5fd" stroke-opacity="0.55" stroke-width="2.5" transform="rotate(-3 800 480)"/>`,
    `<rect x="520" y="176" width="360" height="20" rx="10" fill="#a78bfa" fill-opacity="0.65" transform="rotate(-3 800 480)"/>`,
  );
  for (let i = 0; i < 5; i++) {
    const y = 270 + i * 98;
    els.push(
      `<g transform="rotate(-3 800 480)">
        <rect x="545" y="${y}" width="48" height="48" rx="10" fill="${i < 3 ? "url(#violetGlow)" : "#12101c"}" stroke="#c4b5fd" stroke-opacity="0.6" stroke-width="2"/>
        ${i < 3 ? `<path d="M557 ${y + 24} L568 ${y + 35} L584 ${y + 14}" fill="none" stroke="#ede9fe" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" filter="url(#softGlow)"/>` : ""}
        <rect x="620" y="${y + 8}" width="${230 - i * 22}" height="12" rx="6" fill="#ffffff" fill-opacity="0.22"/>
        <rect x="620" y="${y + 30}" width="${150 + i * 14}" height="8" rx="4" fill="#a78bfa" fill-opacity="0.3"/>
      </g>`,
    );
  }
  els.push(
    `<circle cx="1180" cy="640" r="98" fill="url(#violetGlow)" opacity="0.8"/>`,
    `<circle cx="1180" cy="640" r="72" fill="#09080f" stroke="url(#violet)" stroke-width="8" filter="url(#softGlow)"/>`,
    `<circle cx="1152" cy="612" r="14" fill="#ede9fe"/><circle cx="1208" cy="668" r="14" fill="#ede9fe"/>`,
  );
  return els.join("");
}

function sceneMining() {
  const r = rng(77);
  const els = [glow(500, 420, 460, 0.75), glow(1150, 480, 420, 0.6)];
  for (let i = 0; i < 5; i++) {
    els.push(`<rect x="${90 + i * 92}" y="${250 + (i % 2) * 34}" width="76" height="360" rx="8" fill="url(#panel)" stroke="#a78bfa" stroke-opacity="0.45"/>`);
    for (let k = 0; k < 12; k++) {
      els.push(`<circle cx="${128 + i * 92}" cy="${285 + (i % 2) * 34 + k * 26}" r="4" fill="${k % 3 === 0 ? "#ede9fe" : "#7c3aed"}" fill-opacity="0.8"/>`);
    }
  }
  els.push(
    `<rect x="610" y="530" width="900" height="160" rx="16" fill="#08070d" stroke="#a78bfa" stroke-opacity="0.35"/>`,
    `<path d="M640 590 C 740 590 760 560 840 560 S 950 630 1040 610 S 1180 550 1260 580 S 1400 570 1500 560" fill="none" stroke="#6b7280" stroke-width="3" stroke-dasharray="6 8"/>`,
  );
  for (let i = 0; i < 6; i++) {
    const x = 660 + i * 150;
    const y = 600 + Math.sin(i * 1.7) * 34;
    els.push(
      `<rect x="${x}" y="${y}" width="70" height="70" rx="14" fill="url(#glass)" stroke="#c4b5fd" stroke-opacity="0.7" stroke-width="2"/>`,
      `<circle cx="${x + 35}" cy="${y + 35}" r="11" fill="#ede9fe" filter="url(#softGlow)"/>`,
    );
  }
  for (let i = 0; i < 22; i++) {
    const x = 610 + r() * 880;
    els.push(`<line x1="${x}" y1="140" x2="${x - 30 + r() * 60}" y2="${470 + r() * 40}" stroke="#a78bfa" stroke-opacity="${0.1 + r() * 0.3}" stroke-width="1.2" stroke-dasharray="3 9"/>`);
  }
  return els.join("");
}

function sceneAltcoins(seed) {
  const r = rng(seed);
  const els = [glow(800, 420, 580, 0.85), floorGrid(600)];
  const coins = Array.from({ length: 7 }, (_, i) => ({
    x: 250 + i * 182 + (r() - 0.5) * 60,
    y: 300 + Math.sin(i * 1.2 + 1) * 130 + (r() - 0.5) * 40,
    rad: 44 + (i % 3) * 20,
  }));
  for (const c of coins) {
    els.push(
      `<circle cx="${c.x}" cy="${c.y}" r="${c.rad}" fill="url(#glass)" stroke="#ede9fe" stroke-opacity="0.7" stroke-width="2.5"/>`,
      `<circle cx="${c.x}" cy="${c.y}" r="${c.rad - 12}" fill="none" stroke="#a78bfa" stroke-opacity="0.7" stroke-width="2"/>`,
      `<path d="M${c.x - c.rad * 0.28} ${c.y} L${c.x} ${c.y - c.rad * 0.42} L${c.x + c.rad * 0.3} ${c.y} L${c.x} ${c.y + c.rad * 0.42} Z" fill="#ede9fe" fill-opacity="0.85"/>`,
      `<line x1="${c.x}" y1="${c.y + c.rad}" x2="${c.x}" y2="730" stroke="#a78bfa" stroke-opacity="0.18" stroke-width="1.2" stroke-dasharray="3 9"/>`,
    );
  }
  return els.join("");
}

function sceneStack(seed) {
  const els = [glow(800, 420, 580, 0.8), floorGrid(560)];
  for (let i = 0; i < 6; i++) {
    const w = 620 - i * 42;
    const x = 800 - w / 2;
    const y = 250 + i * 74;
    els.push(
      `<path d="M${800 - w / 2} ${y} L${800} ${y - 94} L${800 + w / 2} ${y} L800 ${y + 94} Z" fill="url(#${i % 2 ? "panel" : "glass"})" stroke="#c4b5fd" stroke-opacity="${0.75 - i * 0.07}" stroke-width="2"/>`,
      `<path d="M${800 - w / 2} ${y} L800 ${y + 94} L800 ${y + 118} L${800 - w / 2} ${y + 24} Z" fill="#7c3aed" fill-opacity="0.18" stroke="#a78bfa" stroke-opacity="0.25"/>`,
      `<path d="M${800 + w / 2} ${y} L800 ${y + 94} L800 ${y + 118} L${800 + w / 2} ${y + 24} Z" fill="#4c1d95" fill-opacity="0.22" stroke="#a78bfa" stroke-opacity="0.25"/>`,
    );
  }
  return els.join("");
}

const catalogue = [
  ["cover-markets.jpg", sceneChart(101, { candles: true })],
  ["cover-derivatives.jpg", sceneChart(202, { candles: true, accent: "#c4b5fd" })],
  ["cover-charts.jpg", sceneChart(303, { candles: false })],
  ["cover-newyear.jpg", sceneBlocks(404)],
  ["cover-network.jpg", sceneNetwork(505, { nodes: 26 })],
  ["cover-onchain.jpg", sceneGlobe(606)],
  ["cover-policy.jpg", sceneColumns(707, { ring: true })],
  ["cover-regulation.jpg", sceneColumns(808, { ring: false })],
  ["cover-tax.jpg", sceneColumns(909, { ring: true })],
  ["cover-defi.jpg", sceneOrbs(111, { count: 9, rail: true })],
  ["cover-staking.jpg", sceneOrbs(222, { count: 7, rail: false })],
  ["cover-vault.jpg", sceneVault(333)],
  ["cover-rwa.jpg", sceneRwa()],
  ["cover-learn.jpg", sceneStack(444)],
  ["cover-security.jpg", sceneShield(555)],
  ["cover-mining.jpg", sceneMining()],
  ["cover-altcoins.jpg", sceneAltcoins(666)],
  ["cover-payments.jpg", scenePayments(777)],
  ["cover-checklist.jpg", sceneChecklist()],
];

for (const [name, inner] of catalogue) {
  const svg = frame(inner, { grid: name !== "cover-security.jpg" });
  await sharp(Buffer.from(svg)).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(OUT, name));
  console.log("wrote", name);
}

// Branded social preview image (1200 x 630).
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  ${defs()}
  <rect width="1200" height="630" fill="#050507"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  ${glow(1000, 80, 520, 0.85)}
  ${glow(80, 620, 380, 0.4)}
  <g transform="translate(72 66)">
    <rect x="0" y="0" width="52" height="52" rx="12" fill="#7c3aed"/>
    <path d="M12 13 L26 39 L40 13" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  <text x="146" y="108" font-family="Arial, Helvetica, sans-serif" font-size="42" font-weight="800" letter-spacing="7" fill="#ffffff">VANTORA</text>
  <text x="72" y="292" font-family="Arial, Helvetica, sans-serif" font-size="82" font-weight="800" letter-spacing="-2" fill="#ffffff">Crypto news,</text>
  <text x="72" y="384" font-family="Arial, Helvetica, sans-serif" font-size="82" font-weight="800" letter-spacing="-2" fill="#ffffff">without the noise.</text>
  <rect x="72" y="430" width="92" height="6" rx="3" fill="#a78bfa"/>
  <text x="72" y="492" font-family="Arial, Helvetica, sans-serif" font-size="25" fill="#a1a1aa">Markets · Regulation · DeFi · Guides · Video</text>
  <g transform="translate(900 230)">
    <circle cx="110" cy="110" r="106" fill="none" stroke="#a78bfa" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="5 12"/>
    <circle cx="110" cy="110" r="72" fill="url(#violetGlow)" opacity="0.75"/>
    <rect x="70" y="66" width="80" height="22" rx="5" fill="#a78bfa" fill-opacity="0.8"/>
    <rect x="88" y="100" width="14" height="56" rx="3" fill="#c4b5fd"/>
    <rect x="108" y="84" width="14" height="84" rx="3" fill="#ede9fe"/>
    <rect x="128" y="112" width="14" height="44" rx="3" fill="#7c3aed"/>
  </g>
  <rect x="72" y="560" width="1056" height="1" fill="#ffffff" fill-opacity="0.14"/>
</svg>`;
await sharp(Buffer.from(og)).png().toFile(path.join(OUT, "og-vantora.png"));
console.log("wrote og-vantora.png");
