export interface Oklab { L: number; a: number; b: number; alpha: number }

const SHADES = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"];

// Tailwind CSS v3.4 default palette, src/public/colors.js (read 2026-12-16). Shades 50 to 950.
const TAILWIND: Record<string, string> = {
  slate: "f8fafc f1f5f9 e2e8f0 cbd5e1 94a3b8 64748b 475569 334155 1e293b 0f172a 020617",
  gray: "f9fafb f3f4f6 e5e7eb d1d5db 9ca3af 6b7280 4b5563 374151 1f2937 111827 030712",
  zinc: "fafafa f4f4f5 e4e4e7 d4d4d8 a1a1aa 71717a 52525b 3f3f46 27272a 18181b 09090b",
  neutral: "fafafa f5f5f5 e5e5e5 d4d4d4 a3a3a3 737373 525252 404040 262626 171717 0a0a0a",
  stone: "fafaf9 f5f5f4 e7e5e4 d6d3d1 a8a29e 78716c 57534e 44403c 292524 1c1917 0c0a09",
  red: "fef2f2 fee2e2 fecaca fca5a5 f87171 ef4444 dc2626 b91c1c 991b1b 7f1d1d 450a0a",
  orange: "fff7ed ffedd5 fed7aa fdba74 fb923c f97316 ea580c c2410c 9a3412 7c2d12 431407",
  amber: "fffbeb fef3c7 fde68a fcd34d fbbf24 f59e0b d97706 b45309 92400e 78350f 451a03",
  yellow: "fefce8 fef9c3 fef08a fde047 facc15 eab308 ca8a04 a16207 854d0e 713f12 422006",
  lime: "f7fee7 ecfccb d9f99d bef264 a3e635 84cc16 65a30d 4d7c0f 3f6212 365314 1a2e05",
  green: "f0fdf4 dcfce7 bbf7d0 86efac 4ade80 22c55e 16a34a 15803d 166534 14532d 052e16",
  emerald: "ecfdf5 d1fae5 a7f3d0 6ee7b7 34d399 10b981 059669 047857 065f46 064e3b 022c22",
  teal: "f0fdfa ccfbf1 99f6e4 5eead4 2dd4bf 14b8a6 0d9488 0f766e 115e59 134e4a 042f2e",
  cyan: "ecfeff cffafe a5f3fc 67e8f9 22d3ee 06b6d4 0891b2 0e7490 155e75 164e63 083344",
  sky: "f0f9ff e0f2fe bae6fd 7dd3fc 38bdf8 0ea5e9 0284c7 0369a1 075985 0c4a6e 082f49",
  blue: "eff6ff dbeafe bfdbfe 93c5fd 60a5fa 3b82f6 2563eb 1d4ed8 1e40af 1e3a8a 172554",
  indigo: "eef2ff e0e7ff c7d2fe a5b4fc 818cf8 6366f1 4f46e5 4338ca 3730a3 312e81 1e1b4b",
  violet: "f5f3ff ede9fe ddd6fe c4b5fd a78bfa 8b5cf6 7c3aed 6d28d9 5b21b6 4c1d95 2e1065",
  purple: "faf5ff f3e8ff e9d5ff d8b4fe c084fc a855f7 9333ea 7e22ce 6b21a8 581c87 3b0764",
  fuchsia: "fdf4ff fae8ff f5d0fe f0abfc e879f9 d946ef c026d3 a21caf 86198f 701a75 4a044e",
  pink: "fdf2f8 fce7f3 fbcfe8 f9a8d4 f472b6 ec4899 db2777 be185d 9d174d 831843 500724",
  rose: "fff1f2 ffe4e6 fecdd3 fda4af fb7185 f43f5e e11d48 be123c 9f1239 881337 4c0519",
};

// CSS named colours, the basic set only (CSS Color Module Level 4, read 2026-12-16).
const NAMED: Record<string, string> = {
  black: "000000", white: "ffffff", red: "ff0000", green: "008000", blue: "0000ff", yellow: "ffff00",
  orange: "ffa500", purple: "800080", pink: "ffc0cb", gray: "808080", grey: "808080", silver: "c0c0c0",
  maroon: "800000", navy: "000080", teal: "008080", olive: "808000", lime: "00ff00", aqua: "00ffff",
  cyan: "00ffff", fuchsia: "ff00ff", magenta: "ff00ff", indigo: "4b0082", violet: "ee82ee",
  brown: "a52a2a", gold: "ffd700", beige: "f5f5dc", ivory: "fffff0",
};

const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

// sRGB 0..255 to Oklab (Ottosson 2020).
function rgb(r: number, g: number, b: number, alpha = 1): Oklab {
  const R = lin(r / 255), G = lin(g / 255), B = lin(b / 255);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    alpha,
  };
}

function hex(h: string, alpha?: number): Oklab {
  if (h.length <= 4) h = [...h].map((c) => c + c).join("");
  const n = (k: number) => parseInt(h.slice(k, k + 2), 16);
  return rgb(n(0), n(2), n(4), alpha ?? (h.length === 8 ? n(6) / 255 : 1));
}

function hsl(h: number, s: number, l: number, alpha: number): Oklab {
  h = ((h % 360) + 360) % 360;
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => 255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)));
  return rgb(f(0), f(8), f(4), alpha);
}

const num = (p: string | undefined, scale: number) => (p === undefined ? NaN : p.endsWith("%") ? (parseFloat(p) * scale) / 100 : parseFloat(p));

/** Hex, rgb()/rgba(), hsl()/hsla(), basic named colours and Tailwind tokens like indigo-500 or indigo-500/50. */
export function parseColor(s: string): Oklab | undefined {
  const t = s.trim().toLowerCase();
  let m = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(t);
  if (m) return hex(m[1]!);
  m = /^(rgba?|hsla?)\(([^()]*)\)$/.exec(t);
  if (m) {
    const p = m[2]!.split(/[\s,/]+/).filter(Boolean);
    if (p.length < 3) return undefined;
    const alpha = p[3] === undefined ? 1 : num(p[3], 1);
    const c = m[1]!.startsWith("rgb")
      ? [num(p[0], 255), num(p[1], 255), num(p[2], 255)]
      : [parseFloat(p[0]!), parseFloat(p[1]!), parseFloat(p[2]!)];
    if ([...c, alpha].some(Number.isNaN)) return undefined;
    return m[1]!.startsWith("rgb") ? rgb(c[0]!, c[1]!, c[2]!, alpha) : hsl(c[0]!, c[1]!, c[2]!, alpha);
  }
  if (NAMED[t]) return hex(NAMED[t]!);
  m = /^([a-z]+)-(\d{2,3})(?:\/(\d{1,3}))?$/.exec(t);
  const k = m ? SHADES.indexOf(m[2]!) : -1;
  if (!m || k < 0 || !TAILWIND[m[1]!]) return undefined;
  return hex(TAILWIND[m[1]!]!.split(" ")[k]!, m[3] === undefined ? undefined : Number(m[3]) / 100);
}

export const oklabDistance = (x: Oklab, y: Oklab) => Math.hypot(x.L - y.L, x.a - y.a, x.b - y.b);

/** Oklch hue in degrees, 0 to 360. */
export const hue = (c: Oklab) => ((Math.atan2(c.b, c.a) * 180) / Math.PI + 360) % 360;
