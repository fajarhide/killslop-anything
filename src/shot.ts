import { mkdirSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { check } from "./core/run";
import { score } from "./core/score";
import type { Finding } from "./core/types";
import { loadText } from "./loaders/text";
import { getPack } from "./packs";

type Playwright = typeof import("playwright");

// Playwright is an optional peer: the build keeps it external and the CLI runs without it.
export async function loadPlaywright(): Promise<Playwright | undefined> {
  try {
    return await import("playwright");
  } catch {
    return loadPlaywrightFrom(process.cwd());
  }
}

// Under npx or a global install the plain import looks next to dist/cli.js, so also try the user's project.
export async function loadPlaywrightFrom(dir: string): Promise<Playwright | undefined> {
  try {
    const m = await import(pathToFileURL(createRequire(join(dir, "x.js")).resolve("playwright")).href);
    return m.chromium ? m : m.default;
  } catch {
    return undefined;
  }
}

type RGBA = [number, number, number, number];

function parseColor(s: string): RGBA | undefined {
  const hex = /^#([0-9a-f]{3,8})$/i.exec(s.trim());
  if (hex) {
    let h = hex[1];
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join("");
    if (h.length !== 6 && h.length !== 8) return undefined;
    const n = (i: number) => parseInt(h.slice(i, i + 2), 16);
    return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1];
  }
  // shortcut: rgb()/rgba() only, which is what getComputedStyle returns for hex, named and rgb colours; oklch() and color() are skipped.
  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+)(%?))?\s*\)$/i.exec(s.trim());
  if (!rgb) return undefined;
  const a = rgb[4] === undefined ? 1 : Number(rgb[4]) / (rgb[5] ? 100 : 1);
  return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3]), a];
}

// The colour seen when `top` is painted over an opaque `under`.
const over = (top: RGBA, under: RGBA): RGBA => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1) as RGBA;

function luminance([r, g, b]: RGBA): number {
  const lin = (c: number) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

const WHITE: RGBA = [255, 255, 255, 1];

/** WCAG contrast ratio of text colour `fg` on background `bg`; NaN when either colour cannot be read. */
export function contrastRatio(fg: string, bg: string): number {
  const f = parseColor(fg);
  const b = parseColor(bg);
  if (!f || !b) return NaN;
  const back = over(b, WHITE);
  const [l1, l2] = [luminance(over(f, back)), luminance(back)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

interface TextBox { selector: string; text: string; color: string; background: string; size: number; weight: number }

// Runs in the page: every visible element with its own text, its colour and the nearest painted background.
// shortcut: background images and gradients are ignored (the colour under them is used), upgrade if they show up in reports.
function collect(): TextBox[] {
  const selectorOf = (el: Element): string => {
    const parts: string[] = [];
    for (let e: Element | null = el; e && e !== document.documentElement; e = e.parentElement) {
      if (e.id) {
        parts.unshift(`#${CSS.escape(e.id)}`);
        break;
      }
      const tag = e.tagName.toLowerCase();
      const same = e.parentElement ? [...e.parentElement.children].filter((c) => c.tagName === e!.tagName) : [];
      parts.unshift(same.length > 1 ? `${tag}:nth-of-type(${same.indexOf(e) + 1})` : tag);
    }
    return parts.join(" > ");
  };
  const out: TextBox[] = [];
  for (const el of document.body.querySelectorAll("*")) {
    const text = [...el.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent ?? "").join(" ").replace(/\s+/g, " ").trim();
    if (!text) continue;
    const st = getComputedStyle(el);
    const box = el.getBoundingClientRect();
    if (!box.width || !box.height || st.visibility !== "visible" || st.display === "none" || Number(st.opacity) === 0) continue;
    let background = "rgba(0, 0, 0, 0)";
    for (let e: Element | null = el; e; e = e.parentElement) {
      const bg = getComputedStyle(e).backgroundColor;
      if (bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") {
        background = bg;
        break;
      }
    }
    out.push({ selector: selectorOf(el), text: text.slice(0, 80), color: st.color, background, size: parseFloat(st.fontSize), weight: Number(st.fontWeight) || 400 });
  }
  return out;
}

function contrastFindings(boxes: TextBox[], path: string): Finding[] {
  const findings: Finding[] = [];
  for (const b of boxes) {
    const ratio = contrastRatio(b.color, b.background);
    const large = b.size >= 24 || (b.size >= 18.66 && b.weight >= 700);
    const min = large ? 3 : 4.5;
    if (!(ratio < min)) continue;
    findings.push({
      ruleId: "ui.contrast",
      severity: "info",
      message: `text contrast ${ratio.toFixed(2)}:1 is below ${min}:1; darken the text or lighten its background`,
      location: { kind: "selector", path, selector: b.selector },
      match: b.text,
    });
  }
  return findings;
}

const isUrl = (s: string) => /^https?:\/\//i.test(s);

function uiScore(path: string): number | undefined {
  if (isUrl(path)) return undefined;
  const input = loadText({ path, text: readFileSync(path, "utf8"), kind: "markup" });
  return score(check(input, [getPack("ui")]), input, "ui");
}

/** `killslop shot <before> <after> [--out dir] [--width 1280] [--full-page]`; returns the exit code. */
export async function runShot(argv: string[], load: () => Promise<Playwright | undefined> = loadPlaywright): Promise<number> {
  try {
    const { values, positionals } = parseArgs({
      args: argv,
      allowPositionals: true,
      options: { out: { type: "string" }, width: { type: "string" }, "full-page": { type: "boolean" } },
    });
    if (positionals.length !== 2) throw new Error("shot needs two inputs: <before> <after> (HTML files or http(s) URLs)");
    const width = values.width === undefined ? 1280 : Number(values.width);
    if (!Number.isInteger(width) || width < 1) throw new Error("--width needs a whole number of pixels");
    for (const p of positionals) {
      if (isUrl(p)) continue;
      const st = statSync(p, { throwIfNoEntry: false });
      if (!st) throw new Error(`${p}: ENOENT`);
      if (!st.isFile()) throw new Error(`${p}: not a file`);
    }
    const pw = await load();
    if (!pw) throw new Error("shot needs Playwright: npm i -D playwright && npx playwright install chromium");

    const outDir = values.out ?? ".";
    mkdirSync(outDir, { recursive: true });
    const browser = await pw.chromium.launch();
    try {
      const page = await browser.newPage({ viewport: { width, height: 800 } });
      const sides = [];
      for (const [name, src] of [["before", positionals[0]], ["after", positionals[1]]] as const) {
        await page.goto(isUrl(src) ? src : pathToFileURL(resolve(src)).href, { waitUntil: "load" });
        const file = join(outDir, `${name}.png`);
        const png = await page.screenshot({ path: file, fullPage: Boolean(values["full-page"]) });
        const findings = contrastFindings(await page.evaluate(collect), src);
        sides.push({ name, src, file, png, findings, score: uiScore(src) });
      }
      const half = (s: (typeof sides)[number]) =>
        `<figure><figcaption>${s.name}${s.score === undefined ? "" : ` (ui score ${s.score})`}</figcaption><img src="data:image/png;base64,${s.png.toString("base64")}"></figure>`;
      await page.setViewportSize({ width: width * 2 + 48, height: 800 });
      await page.setContent(
        `<!doctype html><style>body{margin:0;padding:16px;display:flex;gap:16px;align-items:flex-start;background:#fff;font:600 20px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#111}figure{margin:0;flex:1}figcaption{margin-bottom:8px}img{width:100%;border:1px solid #ccc}</style>${sides.map(half).join("")}`,
        { waitUntil: "load" },
      );
      const compare = join(outDir, "compare.png");
      await page.screenshot({ path: compare, fullPage: true });

      for (const s of sides) {
        for (const f of s.findings) {
          const sel = f.location.kind === "selector" ? f.location.selector : "";
          process.stdout.write(`${s.src}:${sel} ${f.severity} ${f.ruleId} ${f.message} ${JSON.stringify(f.match)}\n`);
        }
        process.stdout.write(`${s.src}: ${s.name}${s.score === undefined ? "" : `, ui score ${s.score}`}, ${s.findings.length} contrast findings\n`);
      }
      process.stdout.write(`wrote ${[...sides.map((s) => s.file), compare].join(", ")}\n`);
    } finally {
      await browser.close();
    }
    return 0;
  } catch (e) {
    process.stderr.write(`killslop: ${(e as Error).message}\n`);
    return 2;
  }
}
